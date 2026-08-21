import fs from "node:fs";
import path from "node:path";
import { scan } from "./scan.js";
import { overlapPairs } from "./overlap.js";
import { gradeSessionTax } from "./grade.js";
import { roast } from "./roast.js";
import { renderTty } from "./render-tty.js";
import { renderBadgeSvg, renderReportSvg } from "./render-svg.js";

const VERSION = "1.0.0";

export async function main(argv) {
  const args = parseArgs(argv);
  if (args.help) {
    process.stdout.write(helpText());
    return 0;
  }
  if (args.version) {
    process.stdout.write(VERSION + "\n");
    return 0;
  }

  const report = scan({
    dir: args.dir || process.cwd(),
    global: args.global,
    includeCaches: args.all,
  });
  if (args.label) report.root = args.label;
  const overlaps = overlapPairs([...report.alwaysOn, ...report.gatedRules]);
  const grade = gradeSessionTax(report.totals.sessionTax);
  const roastLines = args.plain ? [] : roast(report, overlaps);

  if (args.json) {
    process.stdout.write(JSON.stringify(toJson(report, grade, overlaps, roastLines), null, 2) + "\n");
  } else {
    const color = args.color ?? Boolean(process.stdout.isTTY);
    process.stdout.write(renderTty(report, { grade, overlaps, roastLines, color }));
  }

  if (args.svg) {
    const abs = path.resolve(args.svg);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, renderReportSvg(report, { grade, overlaps, roastLines }), "utf8");
    if (!args.json) process.stderr.write(`wrote ${abs}\n`);
  }
  if (args.badge) {
    const abs = path.resolve(args.badge);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, renderBadgeSvg(report, { grade }), "utf8");
    if (!args.json) process.stderr.write(`wrote ${abs}\n`);
  }

  if (args.budget != null && report.totals.sessionTax > args.budget) {
    if (!args.json) {
      process.stderr.write(
        `budget ${args.budget} exceeded: session tax ${report.totals.sessionTax}\n`,
      );
    }
    return 2;
  }
  return 0;
}

export function parseArgs(argv) {
  const args = {
    dir: null,
    global: false,
    all: false,
    json: false,
    svg: null,
    badge: null,
    plain: false,
    budget: null,
    color: null,
    label: null,
    help: false,
    version: false,
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") args.help = true;
    else if (a === "-v" || a === "--version") args.version = true;
    else if (a === "--global" || a === "-g") args.global = true;
    else if (a === "--all") args.all = true;
    else if (a === "--json") args.json = true;
    else if (a === "--plain") args.plain = true;
    else if (a === "--no-color") args.color = false;
    else if (a === "--color") args.color = true;
    else if (a === "--svg") args.svg = argv[++i];
    else if (a === "--badge") args.badge = argv[++i];
    else if (a === "--label") args.label = argv[++i];
    else if (a === "--budget") args.budget = Number(argv[++i]);
    else if (a.startsWith("-")) {
      throw new Error(`unknown flag: ${a}\n${helpText()}`);
    } else rest.push(a);
  }
  if (rest[0]) args.dir = rest[0];
  if (args.budget != null && !Number.isFinite(args.budget)) {
    throw new Error("--budget must be a number");
  }
  return args;
}

function toJson(report, grade, overlaps, roastLines) {
  return {
    version: VERSION,
    root: report.root,
    scope: report.scope,
    totals: report.totals,
    grade,
    roast: roastLines,
    alwaysOn: report.alwaysOn.map(fileJson),
    gatedRules: report.gatedRules.map(fileJson),
    skills: report.skills.map((s) => ({
      name: s.name,
      rel: s.rel,
      catalogTokens: s.catalogTokens,
      bodyTokens: s.bodyTokens,
      missingDescription: s.missingDescription,
    })),
    overlap: overlaps.map((p) => ({
      a: p.a.rel || p.a.name,
      b: p.b.rel || p.b.name,
      score: Number(p.score.toFixed(3)),
    })),
  };
}

function fileJson(f) {
  return {
    rel: f.rel,
    name: f.name,
    tokens: f.tokens,
    kind: f.kind,
    origin: f.origin,
  };
}

function helpText() {
  return `context-tax — your agent pays rent before it writes a line of code

Usage:
  npx context-tax [dir]
  npx context-tax --global
  npx context-tax --json --budget 4000

Options:
  --global          Scan home-dir agent skills (Cursor, Claude, Codex, …)
  --all             With --global, include plugin caches (on disk, not always loaded)
  --json            Machine-readable report
  --svg <file>        Write a README-ready SVG card
  --badge <file>      Write a small shields-style badge
  --label <name>      Override the path shown in output / SVG
  --budget <n>        Exit 2 if session tax exceeds n
  --plain             Skip the roast
  --no-color          Disable ANSI
  -h, --help
  -v, --version

Session tax = always-on instruction files + skill name/description catalog.
Skill bodies are counted separately; they load only when triggered.
Estimates are chars/4, not provider invoices.
`;
}
