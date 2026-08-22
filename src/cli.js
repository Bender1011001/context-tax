import fs from "node:fs";
import path from "node:path";
import { scan } from "./scan.js";
import { overlapPairs } from "./overlap.js";
import { gradeSessionTax } from "./grade.js";
import { roast } from "./roast.js";
import { buildPlan } from "./plan.js";
import { renderTty } from "./render-tty.js";
import { renderBadgeSvg, renderReportSvg } from "./render-svg.js";
import { packageVersion } from "./version.js";

export async function main(argv) {
  const args = parseArgs(argv);
  if (args.help) {
    process.stdout.write(helpText());
    return 0;
  }
  if (args.version) {
    process.stdout.write(packageVersion() + "\n");
    return 0;
  }
  if (args.local && args.globalOnly) {
    throw new Error("use --local or --global, not both");
  }
  if (args.dir && args.globalOnly) {
    throw new Error("a path implies a project scan; drop --global");
  }

  const report = scan({
    dir: args.dir,
    isolated: Boolean(args.dir),
    project: !args.globalOnly,
    global: args.globalOnly || (!args.local && !args.dir),
    includeCaches: args.all,
  });
  if (args.label) report.root = args.label;
  const overlaps = overlapPairs([...report.alwaysOn, ...report.gatedRules]);
  const grade = gradeSessionTax(report.totals.sessionTax);
  const roastLines = args.plain ? [] : roast(report, overlaps);
  const plan = buildPlan(report, overlaps);

  if (args.json) {
    process.stdout.write(
      JSON.stringify(toJson(report, grade, overlaps, roastLines, plan), null, 2) + "\n",
    );
  } else {
    const color = args.color ?? Boolean(process.stdout.isTTY);
    process.stdout.write(renderTty(report, { grade, overlaps, roastLines, plan, color }));
  }

  if (args.svg) {
    const abs = path.resolve(args.svg);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, renderReportSvg(report, { grade, overlaps, roastLines, plan }), "utf8");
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
    local: false,
    globalOnly: false,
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
    else if (a === "--local") args.local = true;
    else if (a === "--global" || a === "-g" || a === "--global-only") args.globalOnly = true;
    else if (a === "--all") args.all = true;
    else if (a === "--json") args.json = true;
    else if (a === "--plain") args.plain = true;
    else if (a === "--no-color") args.color = false;
    else if (a === "--color") args.color = true;
    else if (a === "--svg") args.svg = argv[++i];
    else if (a === "--badge") args.badge = argv[++i];
    else if (a === "--label") args.label = argv[++i];
    else if (a === "--budget") args.budget = Number(argv[++i]);
    else if (a === "--plan") {
      /* plan always prints; flag kept so old scripts do not die */
    } else if (a.startsWith("-")) {
      throw new Error(`unknown flag: ${a}\n${helpText()}`);
    } else rest.push(a);
  }
  if (rest[0]) args.dir = rest[0];
  if (args.budget != null && !Number.isFinite(args.budget)) {
    throw new Error("--budget must be a number");
  }
  return args;
}

function toJson(report, grade, overlaps, roastLines, plan) {
  return {
    version: packageVersion(),
    root: report.root,
    scope: report.scope,
    totals: report.totals,
    grade,
    plan,
    roast: roastLines,
    alwaysOn: report.alwaysOn.map(fileJson),
    gatedRules: report.gatedRules.map(fileJson),
    skills: report.skills.map((s) => ({
      name: s.name,
      rel: s.rel,
      origin: s.origin,
      catalogTokens: s.catalogTokens,
      bodyTokens: s.bodyTokens,
      missingDescription: s.missingDescription,
    })),
    mcp: report.mcp.map((f) => ({
      rel: f.rel,
      servers: f.servers,
      tokens: f.tokens,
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
    importedFrom: f.importedFrom || null,
  };
}

function helpText() {
  return `context-tax — your agent pays rent before it writes a line of code

Usage:
  npx github:Bender1011001/context-tax
  npx github:Bender1011001/context-tax --local
  npx github:Bender1011001/context-tax --global
  npx github:Bender1011001/context-tax --json --budget 4000

Default scan is the repo (cwd up to git root, including nested CLAUDE.md)
plus home-dir skills. Session tax = always-on files + skill labels.

Options:
  --local             Project only (use in CI)
  --global, -g        Home-dir skills only
  --all               With --global, include plugin caches (on disk ≠ loaded)
  --json              Machine-readable report
  --svg <file>        Write a README-ready SVG card
  --badge <file>      Write a small shields-style badge
  --label <name>      Override the path shown in output / SVG
  --budget <n>        Exit 2 if session tax exceeds n
  --plain             Skip the roast
  --plan              Kept for compatibility; the plan always prints
  --no-color          Disable ANSI
  -h, --help
  -v, --version

MCP config is listed but not added to session tax (config ≠ tool schemas).
@path imports in CLAUDE.md / AGENTS.md are followed and counted as always-on.
Estimates are chars/4, not provider invoices.
`;
}
