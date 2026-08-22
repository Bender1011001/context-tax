import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { estimateTokens, extractAtImports, parseFrontmatter, skillCatalogTokens, stripBom } from "./tokens.js";
import { displayPath } from "./format.js";
import {
  ancestorDirs,
  findGitRoot,
  globalMcpFiles,
  globalSearchRoots,
  isAlwaysOnBasename,
  projectMcpFiles,
  projectRootInstructionFiles,
  projectSearchRoots,
  shouldSkipDir,
} from "./paths.js";

const MAX_FILE_BYTES = 1_000_000;
const MAX_IMPORTS = 24;

export function scan({
  dir,
  isolated,
  project: doProject = true,
  global: doGlobal = false,
  includeCaches = false,
} = {}) {
  const cwd = path.resolve(dir || process.cwd());
  const treatIsolated = isolated ?? Boolean(dir);
  const gitRoot = findGitRoot(cwd);
  const root = treatIsolated ? cwd : gitRoot;
  const files = [];
  const seen = new Set();

  const visit = (abs, origin) => {
    const resolved = path.resolve(abs);
    if (seen.has(resolved)) return;
    seen.add(resolved);
    collect(resolved, origin, files, root, seen);
  };

  if (doProject) {
    const top = root;
    for (const ancestor of ancestorDirs(cwd, top)) {
      for (const p of projectRootInstructionFiles(ancestor)) visit(p, "project");
      for (const p of projectSearchRoots(ancestor)) visit(p, "project");
    }
    for (const p of projectMcpFiles(top)) visit(p, "project");
  }

  if (doGlobal) {
    for (const p of globalSearchRoots({ includeCaches })) visit(p, "global");
    for (const p of globalMcpFiles()) visit(p, "global");
  }

  followAtImports(files, seen, root);

  const alwaysOn = files.filter((f) => f.kind === "always-on");
  const gatedRules = files.filter((f) => f.kind === "gated-rule");
  const skills = files.filter((f) => f.kind === "skill");
  const mcp = files.filter((f) => f.kind === "mcp-config");

  const catalogTokens = skills.reduce((sum, s) => sum + s.catalogTokens, 0);
  const bodyTokens = skills.reduce((sum, s) => sum + s.bodyTokens, 0);
  const alwaysOnTokens = alwaysOn.reduce((sum, f) => sum + f.tokens, 0);
  const gatedTokens = gatedRules.reduce((sum, f) => sum + f.tokens, 0);
  const mcpTokens = mcp.reduce((sum, f) => sum + f.tokens, 0);
  const mcpServers = [...new Set(mcp.flatMap((f) => f.servers || []))];
  const sessionTax = alwaysOnTokens + catalogTokens;

  return {
    root,
    scope: doProject && doGlobal ? "project+global" : doGlobal ? "global" : "project",
    includeCaches,
    files,
    alwaysOn,
    gatedRules,
    skills,
    mcp,
    totals: {
      alwaysOnTokens,
      catalogTokens,
      gatedTokens,
      bodyTokens,
      mcpTokens,
      mcpServerCount: mcpServers.length,
      sessionTax,
      onDisk: alwaysOnTokens + catalogTokens + gatedTokens + bodyTokens + mcpTokens,
      skillCount: skills.length,
      alwaysOnCount: alwaysOn.length,
      importCount: alwaysOn.filter((f) => f.importedFrom).length,
    },
  };
}

function followAtImports(files, seen, root) {
  const queue = files.filter((f) => f.kind === "always-on" && f.text);
  let n = 0;
  while (queue.length && n < MAX_IMPORTS) {
    const parent = queue.shift();
    const base = path.dirname(parent.path);
    for (const rel of extractAtImports(parent.text)) {
      const abs = path.resolve(base, rel);
      const fileKey = `file:${abs}`;
      if (seen.has(fileKey)) continue;
      if (!safeImportTarget(abs, root)) continue;
      n += 1;
      const record = readInstruction(abs, parent.origin || "project", root, "always-on");
      if (!record) continue;
      record.importedFrom = parent.rel;
      files.push(record);
      seen.add(fileKey);
      queue.push(record);
    }
  }
}

function safeImportTarget(abs, root) {
  const posix = abs.replace(/\\/g, "/");
  if (posix.includes("/node_modules/") || posix.includes("/.git/")) return false;
  const home = os.homedir().replace(/\\/g, "/");
  const rootPosix = String(root).replace(/\\/g, "/");
  if (posix.startsWith(rootPosix + "/") || posix === rootPosix) return true;
  if (posix.startsWith(home + "/") || posix === home) return true;
  return false;
}

function collect(abs, origin, files, root, seen) {
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    return;
  }

  if (stat.isFile()) {
    addFile(abs, origin, files, root, seen);
    return;
  }

  if (!stat.isDirectory()) return;
  walkDir(abs, origin, files, root, 0, seen);
}

function walkDir(dir, origin, files, root, depth, seen) {
  if (depth > 12) return;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (shouldSkipDir(entry.name)) continue;
      walkDir(path.join(dir, entry.name), origin, files, root, depth + 1, seen);
      continue;
    }
    if (!entry.isFile()) continue;
    addFile(path.join(dir, entry.name), origin, files, root, seen);
  }
}

function addFile(abs, origin, files, root, seen) {
  const resolved = path.resolve(abs);
  const fileKey = `file:${resolved}`;
  if (seen.has(fileKey)) return;
  seen.add(fileKey);
  const record = classifyFile(resolved, origin, root);
  if (record) files.push(record);
}

function classifyFile(abs, origin, root) {
  const name = path.basename(abs);
  const lower = name.toLowerCase();
  if (lower === "mcp.json" || lower === ".mcp.json" || lower === ".claude.json") {
    return readMcp(abs, origin, root);
  }
  if (lower === "skill.md") return readSkill(abs, origin, root);
  if (isAlwaysOnBasename(name) || name === "copilot-instructions.md") {
    return readInstruction(abs, origin, root, "always-on");
  }
  if (/\.(mdc|md)$/i.test(name) && isRulePath(abs)) {
    return readCursorRule(abs, origin, root);
  }
  return null;
}

function isRulePath(abs) {
  const n = abs.replace(/\\/g, "/");
  return (
    n.includes("/.cursor/rules/") ||
    n.includes("/.windsurf/rules/") ||
    n.includes("/.continue/rules/") ||
    n.includes("/.github/instructions/") ||
    n.includes("/.github/agents/") ||
    n.includes("/.claude/rules/")
  );
}

function readSkill(abs, origin, root) {
  const text = readText(abs);
  if (text == null) return null;
  const { attrs, body } = parseFrontmatter(text);
  return {
    kind: "skill",
    origin,
    path: abs,
    rel: displayPath(abs, root),
    name: String(attrs.name || path.basename(path.dirname(abs))),
    description: String(attrs.description || ""),
    catalogTokens: skillCatalogTokens(attrs),
    bodyTokens: estimateTokens(body),
    tokens: estimateTokens(text),
    bytes: Buffer.byteLength(text),
    missingDescription: !String(attrs.description || "").trim(),
    text,
  };
}

function readCursorRule(abs, origin, root) {
  const text = readText(abs);
  if (text == null) return null;
  const { attrs, body } = parseFrontmatter(text);
  const alwaysApply = attrs.alwaysApply === true;
  const hasGlobs = Boolean(attrs.globs) || Boolean(attrs.glob);
  const kind = alwaysApply || !hasGlobs ? "always-on" : "gated-rule";
  return {
    kind,
    origin,
    path: abs,
    rel: displayPath(abs, root),
    name: path.basename(abs),
    tokens: estimateTokens(text),
    bytes: Buffer.byteLength(text),
    alwaysApply,
    globs: attrs.globs || attrs.glob || "",
    description: String(attrs.description || ""),
    bodyTokens: estimateTokens(body),
    text,
  };
}

function readInstruction(abs, origin, root, kind) {
  const text = readText(abs);
  if (text == null) return null;
  return {
    kind,
    origin,
    path: abs,
    rel: displayPath(abs, root),
    name: path.basename(abs),
    tokens: estimateTokens(text),
    bytes: Buffer.byteLength(text),
    text,
  };
}

function readMcp(abs, origin, root) {
  const text = readText(abs);
  if (text == null) return null;
  let servers = [];
  let slice = text;
  try {
    const json = JSON.parse(text);
    const table = json.mcpServers || json.servers || {};
    if (table && typeof table === "object" && !Array.isArray(table)) {
      servers = Object.keys(table);
      if (servers.length) slice = JSON.stringify(table);
    }
  } catch {
    servers = [];
  }
  if (!servers.length) return null;
  return {
    kind: "mcp-config",
    origin,
    path: abs,
    rel: displayPath(abs, root),
    name: path.basename(abs),
    tokens: estimateTokens(slice),
    bytes: Buffer.byteLength(slice),
    servers,
    serverCount: servers.length,
    text: slice,
  };
}

function readText(abs) {
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    return null;
  }
  if (stat.size > MAX_FILE_BYTES) return null;
  let buf;
  try {
    buf = fs.readFileSync(abs);
  } catch {
    return null;
  }
  if (buf.includes(0)) return null;
  return stripBom(buf.toString("utf8"));
}
