import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const SKIP_DIR_NAMES = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "coverage",
  ".next",
  ".nuxt",
  ".output",
  ".turbo",
  ".cache",
  ".venv",
  "venv",
  "__pycache__",
  "target",
  "vendor",
  ".idea",
  ".vscode",
]);

const ALWAYS_ON_BASENAMES = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  "CODEX.md",
  "GEMINI.md",
  ".cursorrules",
  ".windsurfrules",
  ".clinerules",
  ".roomodes",
  "copilot-instructions.md",
]);

const RULE_DIRS = [
  ".cursor/rules",
  ".windsurf/rules",
  ".continue/rules",
  ".github/instructions",
  ".github/agents",
  ".github/copilot",
  ".claude/rules",
];

const SKILL_DIRS = [
  ".agents/skills",
  ".claude/skills",
  ".cursor/skills",
  ".codex/skills",
  ".github/skills",
  "skills",
  ".agents/plugins",
];

export function findGitRoot(startDir) {
  let dir = path.resolve(startDir);
  while (true) {
    if (fs.existsSync(path.join(dir, ".git"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return path.resolve(startDir);
    dir = parent;
  }
}

export function isAlwaysOnBasename(name) {
  return ALWAYS_ON_BASENAMES.has(name);
}

export function projectSearchRoots(root) {
  const rels = [
    ...RULE_DIRS,
    ...SKILL_DIRS,
    ".cursor",
    ".claude",
    ".agents",
    ".codex",
    ".github",
    ".gemini",
    ".windsurf",
    ".continue",
  ];
  return uniqueExisting(rels.map((rel) => path.join(root, rel)));
}

export function projectRootInstructionFiles(root) {
  const names = [
    "AGENTS.md",
    "CLAUDE.md",
    "CODEX.md",
    "GEMINI.md",
    ".cursorrules",
    ".windsurfrules",
    ".clinerules",
    "copilot-instructions.md",
  ];
  return uniqueExisting(names.map((name) => path.join(root, name)));
}

/** Walk start up through stop (inclusive), for nested CLAUDE.md. */
export function ancestorDirs(start, stop) {
  const dirs = [];
  let dir = path.resolve(start);
  const end = path.resolve(stop);
  const seen = new Set();
  while (!seen.has(dir)) {
    seen.add(dir);
    dirs.push(dir);
    if (dir === end) break;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return dirs;
}

const MCP_REL = [
  ".cursor/mcp.json",
  ".mcp.json",
  "mcp.json",
  ".vscode/mcp.json",
  ".claude/mcp.json",
];

export function projectMcpFiles(root) {
  return uniqueExisting(MCP_REL.map((rel) => path.join(root, rel)));
}

export function globalMcpFiles() {
  const home = os.homedir();
  return uniqueExisting([
    path.join(home, ".cursor", "mcp.json"),
    path.join(home, ".claude.json"),
    path.join(home, ".codex", "mcp.json"),
  ]);
}

export function globalSearchRoots({ includeCaches = false } = {}) {
  const home = os.homedir();
  const candidates = [
    path.join(home, ".cursor", "skills-cursor"),
    path.join(home, ".cursor", "skills"),
    path.join(home, ".claude", "skills"),
    path.join(home, ".claude", "CLAUDE.md"),
    path.join(home, ".codex", "skills"),
    path.join(home, ".codex", "AGENTS.md"),
    path.join(home, ".agents", "skills"),
    path.join(home, ".gemini", "skills"),
    path.join(home, ".continue", "rules"),
  ];
  if (includeCaches) {
    candidates.push(
      path.join(home, ".cursor", "plugins"),
      path.join(home, ".agents", "plugins"),
      path.join(home, ".claude", "plugins", "cache"),
      path.join(home, ".codex", "plugins", "cache"),
      path.join(home, ".cursor", "extensions"),
    );
  }
  return uniqueExisting(candidates);
}

function uniqueExisting(pathsToCheck) {
  const seen = new Set();
  const out = [];
  for (const p of pathsToCheck) {
    const abs = path.resolve(p);
    if (seen.has(abs)) continue;
    seen.add(abs);
    if (fs.existsSync(abs)) out.push(abs);
  }
  return out;
}

export function shouldSkipDir(name) {
  return SKIP_DIR_NAMES.has(name);
}
