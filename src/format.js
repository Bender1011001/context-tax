import os from "node:os";
import path from "node:path";

export function commas(n) {
  return Math.round(Number(n) || 0).toLocaleString("en-US");
}

export function dollars(n) {
  const v = Number(n) || 0;
  if (v < 0.01) return "<$0.01";
  if (v < 10) return `$${v.toFixed(2)}`;
  return `$${v.toFixed(0)}`;
}

export function bar(value, max, width = 22) {
  const safeMax = Math.max(max, 1);
  const filled = Math.round((Math.max(0, value) / safeMax) * width);
  return "█".repeat(filled) + "░".repeat(Math.max(0, width - filled));
}

export function relPath(from, to) {
  const rel = to.startsWith(from) ? to.slice(from.length).replace(/^[\\/]/, "") : to;
  return rel.replace(/\\/g, "/");
}

/** Home-relative (~/…) for global files; repo-relative otherwise. */
export function displayPath(abs, root) {
  const posix = String(abs).replace(/\\/g, "/");
  const home = os.homedir().replace(/\\/g, "/");
  if (posix === home || posix.startsWith(home + "/")) {
    return "~" + posix.slice(home.length);
  }
  const base = root ? String(root).replace(/\\/g, "/") : "";
  if (base && (posix === base || posix.startsWith(base + "/"))) {
    return relPath(root, abs);
  }
  return path.posix.normalize(posix);
}

export function ansi(enabled) {
  const wrap = (code) => (s) => (enabled ? `\x1b[${code}m${s}\x1b[0m` : String(s));
  return {
    bold: wrap("1"),
    dim: wrap("2"),
    red: wrap("31"),
    green: wrap("32"),
    yellow: wrap("33"),
    blue: wrap("34"),
    magenta: wrap("35"),
    cyan: wrap("36"),
    white: wrap("37"),
    bgRed: wrap("41"),
    bgGreen: wrap("42"),
    bgYellow: wrap("43"),
  };
}

export function gradeColor(letter, paint) {
  if (letter === "A") return paint.green;
  if (letter === "B") return paint.cyan;
  if (letter === "C") return paint.yellow;
  if (letter === "D") return paint.magenta;
  return paint.red;
}
