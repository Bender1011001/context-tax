import { commas } from "./format.js";

export function roast(report, overlaps) {
  const lines = [];
  const { totals, alwaysOn, skills } = report;
  const tax = totals.sessionTax;

  if (tax >= 12000) {
    lines.push(`Session tax is ${commas(tax)} tokens. The model pays this before it reads your question.`);
  } else if (tax >= 6000) {
    lines.push(`${commas(tax)} tokens of welcome mat. Anthropic's own guidance is a screenful, not a handbook.`);
  } else if (tax >= 3000) {
    lines.push(`${commas(tax)} tokens always-on. Fine if every line earns its seat. Most of these don't.`);
  } else {
    lines.push(`${commas(tax)} tokens before hello. That's actually polite.`);
  }

  const fat = [...alwaysOn].sort((a, b) => b.tokens - a.tokens)[0];
  if (fat && fat.tokens >= 2500) {
    lines.push(`${fat.name} is ${commas(fat.tokens)} tokens by itself. Put procedures in a skill. Keep this file mean.`);
  }

  const claude = alwaysOn.find((f) => f.name === "CLAUDE.md");
  const agents = alwaysOn.find((f) => f.name === "AGENTS.md");
  if (claude && agents) {
    const pair = overlaps.find(
      (p) =>
        (p.a.name === "CLAUDE.md" && p.b.name === "AGENTS.md") ||
        (p.b.name === "CLAUDE.md" && p.a.name === "AGENTS.md"),
    );
    if (pair && pair.score >= 0.35) {
      lines.push(
        `CLAUDE.md and AGENTS.md are ${Math.round(pair.score * 100)}% the same file. Pick one. Point the other at it.`,
      );
    } else {
      lines.push("You maintain CLAUDE.md and AGENTS.md. One of them is already the other agent's problem.");
    }
  }

  if (skills.length >= 40) {
    lines.push(`${skills.length} skills installed. That's a bookstore. Catalog tax alone is ${commas(totals.catalogTokens)} tokens every session.`);
  } else if (skills.length >= 15) {
    lines.push(`${skills.length} skills. Each one costs name+description forever, body when it fires. Delete the ones you haven't used this month.`);
  }

  const mute = skills.filter((s) => s.missingDescription);
  if (mute.length) {
    lines.push(`${mute.length} skill${mute.length === 1 ? "" : "s"} have no description. The agent cannot trigger what it cannot see.`);
  }

  const giant = [...skills].sort((a, b) => b.bodyTokens - a.bodyTokens)[0];
  if (giant && giant.bodyTokens >= 4000) {
    lines.push(`${giant.name} is ${commas(giant.bodyTokens)} tokens when it loads. Split it or the skill is the task.`);
  }

  if (overlaps[0] && overlaps[0].score >= 0.25 && lines.length < 5) {
    const p = overlaps[0];
    lines.push(`${p.a.name} overlaps ${p.b.name} by ${Math.round(p.score * 100)}%. The model does not get smarter from déjà vu.`);
  }

  if (report.totals.mcpServerCount) {
    lines.push(
      `${report.totals.mcpServerCount} MCP servers in config. Their tool schemas are extra rent, not in this number.`,
    );
  }

  if (report.totals.importCount) {
    lines.push(
      `${report.totals.importCount} @import${report.totals.importCount === 1 ? "" : "s"} pulled into always-on. That is still boot tax.`,
    );
  }

  return unique(lines).slice(0, 5);
}

function unique(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    if (seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}
