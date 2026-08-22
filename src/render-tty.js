import { ansi, bar, commas, dollars, gradeColor } from "./format.js";
import { USD_PER_MILLION_INPUT, sessionCostUsd } from "./grade.js";

export function renderTty(report, { grade, overlaps, roastLines, plan = [], color = true } = {}) {
  const paint = ansi(color);
  const t = report.totals;
  const letterPaint = gradeColor(grade.letter, paint);
  const maxBar = Math.max(
    ...report.alwaysOn.map((f) => f.tokens),
    ...report.skills.map((s) => s.bodyTokens),
    1,
  );

  const lines = [];
  lines.push("");
  lines.push(paint.bold("  context-tax") + paint.dim("  ·  rent before hello"));
  lines.push(paint.dim("  " + String(report.root).replace(/\\/g, "/") + "  ·  " + report.scope));
  lines.push("");
  lines.push(
    "  " +
      paint.bold("session tax") +
      "  " +
      paint.bold(commas(t.sessionTax)) +
      " est. tokens" +
      "    " +
      letterPaint(paint.bold("grade " + grade.letter)) +
      paint.dim("  " + grade.title),
  );
  lines.push(
    paint.dim(
      `  ${commas(t.alwaysOnTokens)} always-on  +  ${commas(t.catalogTokens)} skill labels  ·  ${grade.blurb}`,
    ),
  );
  lines.push(
    paint.dim(
      `  100 sessions ≈ ${dollars(sessionCostUsd(t.sessionTax))}  (illustration, $${USD_PER_MILLION_INPUT}/MTok input · not an invoice)`,
    ),
  );
  lines.push("");

  lines.push(paint.bold("  ALWAYS-ON") + paint.dim("  every session, every turn"));
  if (!report.alwaysOn.length) {
    lines.push(paint.dim("  (none found)"));
  } else {
    const rows = [...report.alwaysOn].sort((a, b) => b.tokens - a.tokens).slice(0, 12);
    for (const f of rows) {
      const tag = extraTag(f);
      lines.push(rowLine(paint, f.tokens, maxBar, (f.rel || f.name) + tag));
    }
    if (report.alwaysOn.length > 12) {
      lines.push(paint.dim(`  … ${report.alwaysOn.length - 12} more`));
    }
  }
  lines.push(paint.dim(`  ${"".padStart(22, "─")}  ${commas(t.alwaysOnTokens)}`));
  lines.push("");

  if (report.gatedRules.length) {
    lines.push(paint.bold("  GATED RULES") + paint.dim("  globs / not alwaysApply"));
    const rows = [...report.gatedRules].sort((a, b) => b.tokens - a.tokens).slice(0, 8);
    for (const f of rows) {
      lines.push(rowLine(paint, f.tokens, maxBar, f.rel || f.name));
    }
    lines.push(paint.dim(`  ${commas(t.gatedTokens)} tokens if those globs hit`));
    lines.push("");
  }

  lines.push(
    paint.bold("  SKILLS") +
      paint.dim(`  ${t.skillCount} installed  ·  labels always  ·  bodies on demand`),
  );
  if (!report.skills.length) {
    lines.push(paint.dim("  (none found)"));
  } else {
    lines.push(
      paint.dim(
        `  catalog ${commas(t.catalogTokens)}   bodies on disk ${commas(t.bodyTokens)}`,
      ),
    );
    const rows = [...report.skills].sort((a, b) => b.bodyTokens - a.bodyTokens).slice(0, 8);
    for (const s of rows) {
      const label = `${s.name}${s.missingDescription ? "  ! no description" : ""}`;
      lines.push(rowLine(paint, s.bodyTokens, maxBar, label + paint.dim(`  ${s.rel}`)));
    }
    if (report.skills.length > 8) {
      lines.push(paint.dim(`  … ${report.skills.length - 8} more`));
    }
  }
  lines.push("");

  if (report.mcp && report.mcp.length) {
    lines.push(
      paint.bold("  MCP CONFIG") +
        paint.dim(`  ${t.mcpServerCount} server(s) · ${commas(t.mcpTokens)} tokens of JSON · not tool schemas`),
    );
    for (const f of report.mcp.slice(0, 4)) {
      const names = (f.servers || []).slice(0, 6).join(", ") || "(unparsed)";
      lines.push(`  ${f.rel}  ${names}`);
    }
    lines.push("");
  }

  if (overlaps.length) {
    lines.push(paint.bold("  OVERLAP") + paint.dim("  same instructions, multiple files"));
    for (const p of overlaps.slice(0, 4)) {
      lines.push(
        `  ${Math.round(p.score * 100)}%  ${p.a.name}  ↔  ${p.b.name}`,
      );
    }
    lines.push("");
  }

  if (plan.length) {
    lines.push(paint.bold("  PLAN") + paint.dim("  no writes"));
    plan.forEach((item, i) => {
      lines.push(`  ${i + 1}. ${item.action.toUpperCase()}  ${item.title}`);
      lines.push(paint.dim(`     ${item.suggestion}`));
    });
    lines.push("");
  }

  if (roastLines.length) {
    lines.push(paint.bold("  ROAST"));
    for (const r of roastLines) {
      lines.push("  " + paint.yellow("→") + "  " + r);
    }
    lines.push("");
  }

  lines.push(paint.dim("  tokens are chars/4 estimates, not provider invoices"));
  lines.push(paint.dim("  skills load name+description every session; bodies only when triggered"));
  lines.push(paint.dim("  MCP tool schemas, system prompt, and the chat are not in session tax"));
  lines.push("");
  return lines.join("\n");
}

function extraTag(f) {
  const bits = [];
  if (f.origin === "global") bits.push("global");
  if (f.importedFrom) bits.push("imported by " + f.importedFrom);
  return bits.length ? `  (${bits.join(", ")})` : "";
}

function rowLine(paint, value, maxBar, label) {
  return `  ${paint.cyan(bar(value, maxBar))}  ${commas(value).padStart(7)}  ${label}`;
}
