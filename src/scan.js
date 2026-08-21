import fs from "node:fs";
import path from "node:path";
import { estimateTokens, parseFrontmatter, skillCatalogTokens } from "./tokens.js";
import {
  findGitRoot,
  globalSearchRoots,
  isAlwaysOnBasename,
  projectRootInstructionFiles,
  projectSearchRoots,
  shouldSkipDir,
} from "./paths.js";
import { relPath } from "./format.js";

const MAX_FILE_BYTES = 1_000_000;

export function scan({ dir, global: scanGlobal = false, includeCaches = false } = {}) {
  const start = path.resolve(dir || process.cwd());
  const root = dir ? start : findGitRoot(start);
  const files = [];
  const seen = new Set();

  const visit = (abs, origin) => {
    const resolved = path.resolve(abs);
    if (seen.has(resolved)) return;
    seen.add(resolved);
    collect(resolved, origin, files, root, seen);
  };

  if (scanGlobal) {
    for (const p of globalSearchRoots({ includeCaches })) visit(p, "global");
  } else {
    for (const p of projectRootInstructionFiles(root)) visit(p, "project");
    for (const p of projectSearchRoots(root)) visit(p, "project");
  }

  const alwaysOn = files.filter((f) => f.kind === "always-on");
  const gatedRules = files.filter((f) => f.kind === "gated-rule");
  const skills = files.filter((f) => f.kind === "skill");

  const catalogTokens = skills.reduce((sum, s) => sum + s.catalogTokens, 0);
  const bodyTokens = skills.reduce((sum, s) => sum + s.bodyTokens, 0);
  const alwaysOnTokens = alwaysOn.reduce((sum, f) => sum + f.tokens, 0);
  const gatedTokens = gatedRules.reduce((sum, f) => sum + f.tokens, 0);
  const sessionTax = alwaysOnTokens + catalogTokens;

  return {
    root,
    scope: scanGlobal ? "global" : "project",
    includeCaches,
    files,
    alwaysOn,
    gatedRules,
    skills,
    totals: {
      alwaysOnTokens,
      catalogTokens,
      gatedTokens,
      bodyTokens,
      sessionTax,
      onDisk: alwaysOnTokens + catalogTokens + gatedTokens + bodyTokens,
      skillCount: skills.length,
      alwaysOnCount: alwaysOn.length,
    },
  };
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
    rel: relPath(root, abs),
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
    rel: relPath(root, abs),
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
    rel: relPath(root, abs),
    name: path.basename(abs),
    tokens: estimateTokens(text),
    bytes: Buffer.byteLength(text),
    text,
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
  return buf.toString("utf8");
}
