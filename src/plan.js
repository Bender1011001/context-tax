import { commas } from "./format.js";

export function buildPlan(report, overlaps) {
  const items = [];
  const used = new Set();

  for (const p of overlaps) {
    if (p.score < 0.35) continue;
    const { keep, drop } = preferKeep(p.a, p.b);
    used.add(drop.path);
    const pct = Math.round(p.score * 100);
    const stub =
      drop.name === "CLAUDE.md" && keep.name === "AGENTS.md"
        ? `Replace ${drop.rel} with one line: @AGENTS.md`
        : `Point ${drop.rel} at ${keep.rel}, or delete it`;
    items.push({
      action: "merge",
      title: `Keep ${keep.name}, collapse ${drop.name}`,
      detail: `${pct}% overlap · ${commas(keep.tokens)} + ${commas(drop.tokens)} est. tokens`,
      suggestion: stub,
    });
  }

  for (const f of [...report.alwaysOn].sort((a, b) => b.tokens - a.tokens)) {
    if (used.has(f.path)) continue;
    if (f.importedFrom) continue;
    if (f.tokens < 2500) continue;
    items.push({
      action: "trim",
      title: `Cut ${f.name} (${commas(f.tokens)} always-on)`,
      detail: f.rel,
      suggestion: "Move procedures into a skill. Keep this file a screenful.",
    });
  }

  const mute = report.skills.filter((s) => s.missingDescription);
  if (mute.length) {
    items.push({
      action: "fix",
      title: `${mute.length} skill${mute.length === 1 ? "" : "s"} with no description`,
      detail: mute
        .slice(0, 4)
        .map((s) => s.name)
        .join(", "),
      suggestion: "Add YAML description or the agent will not trigger them.",
    });
  }

  const giant = [...report.skills].sort((a, b) => b.bodyTokens - a.bodyTokens)[0];
  if (giant && giant.bodyTokens >= 4000) {
    items.push({
      action: "split",
      title: `${giant.name} is ${commas(giant.bodyTokens)} tokens when it fires`,
      detail: giant.rel,
      suggestion: "Split the skill or the skill is the task.",
    });
  }

  if (report.totals.mcpServerCount) {
    items.push({
      action: "note",
      title: `${report.totals.mcpServerCount} MCP server${report.totals.mcpServerCount === 1 ? "" : "s"} configured`,
      detail: `${commas(report.totals.mcpTokens)} tokens of config JSON, not expanded tool schemas`,
      suggestion: "Tool schemas are extra rent this scanner does not measure.",
    });
  }

  const longDesc = report.skills.filter((s) => s.catalogTokens >= 120);
  if (longDesc.length >= 5) {
    items.push({
      action: "trim",
      title: `${longDesc.length} skills have fat descriptions`,
      detail: `catalog tax ${commas(report.totals.catalogTokens)} every session`,
      suggestion: "Descriptions load at boot. One sentence each.",
    });
  }

  return items.slice(0, 8);
}

function preferKeep(a, b) {
  const rank = (f) => {
    if (f.name === "AGENTS.md") return 0;
    if (f.name === "CLAUDE.md") return 1;
    return 2;
  };
  if (rank(a) !== rank(b)) {
    return rank(a) < rank(b) ? { keep: a, drop: b } : { keep: b, drop: a };
  }
  return a.tokens <= b.tokens ? { keep: a, drop: b } : { keep: b, drop: a };
}
