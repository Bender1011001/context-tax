import { commas } from "./format.js";

const FONT = "ui-sans-serif, Segoe UI, Helvetica, Arial, sans-serif";

export function renderReportSvg(report, { grade, overlaps, roastLines, plan = [] } = {}) {
  const t = report.totals;
  const always = [...report.alwaysOn].sort((a, b) => b.tokens - a.tokens).slice(0, 6);
  const skills = [...report.skills].sort((a, b) => b.bodyTokens - a.bodyTokens).slice(0, 5);
  const maxBar = Math.max(...always.map((f) => f.tokens), 1);
  const gradeFill = gradeFillColor(grade.letter);

  const parts = [];
  let y = 0;
  const add = (delta, html) => {
    parts.push(html);
    y += delta;
  };

  y = 48;
  add(0, `<text x="48" y="${y}" fill="#f0883e" font-size="14" font-weight="700" font-family="${FONT}" letter-spacing="0.16em">CONTEXT-TAX</text>`);
  y = 88;
  add(0, `<text x="48" y="${y}" fill="#e6edf3" font-size="28" font-weight="700" font-family="${FONT}">rent before hello</text>`);
  y = 116;
  add(
    0,
    `<text x="48" y="${y}" fill="#8b949e" font-size="14" font-family="${FONT}">${escapeXml(truncate(String(report.root).replace(/\\/g, "/"), 74))}</text>`,
  );

  y = 138;
  add(
    0,
    `<rect x="48" y="${y}" width="784" height="48" rx="12" fill="#161b22"/>
     <text x="68" y="${y + 30}" fill="#e6edf3" font-size="16" font-family="${FONT}">session tax  ${commas(t.sessionTax)} est. tokens</text>
     <rect x="752" y="${y + 12}" width="56" height="24" rx="8" fill="${gradeFill}"/>
     <text x="780" y="${y + 29}" text-anchor="middle" fill="#0d1117" font-size="14" font-weight="700" font-family="${FONT}">${escapeXml(grade.letter)}</text>`,
  );

  y = 208;
  add(
    0,
    `<text x="48" y="${y}" fill="#8b949e" font-size="12" font-family="${FONT}">${commas(t.alwaysOnTokens)} always-on  ·  ${commas(t.catalogTokens)} skill labels  ·  ${escapeXml(report.scope || "")}  ·  chars/4 est.</text>`,
  );

  y = 240;
  add(0, `<text x="48" y="${y}" fill="#e6edf3" font-size="13" font-weight="700" font-family="${FONT}">ALWAYS-ON</text>`);
  y = 252;
  for (const f of always) {
    const w = Math.max(4, Math.round((f.tokens / maxBar) * 500));
    add(
      0,
      `<text x="48" y="${y + 14}" fill="#8b949e" font-size="12" font-family="${FONT}">${escapeXml(truncate(f.rel || f.name, 38))}</text>
       <rect x="320" y="${y}" width="500" height="14" rx="7" fill="#21262d"/>
       <rect x="320" y="${y}" width="${w}" height="14" rx="7" fill="#f0883e"/>
       <text x="828" y="${y + 12}" text-anchor="end" fill="#e6edf3" font-size="12" font-family="${FONT}">${commas(f.tokens)}</text>`,
    );
    y += 28;
  }

  y += 16;
  add(0, `<text x="48" y="${y}" fill="#e6edf3" font-size="13" font-weight="700" font-family="${FONT}">SKILLS  ${t.skillCount}  ·  ${commas(t.bodyTokens)} body tokens on disk</text>`);
  y += 22;
  if (!skills.length) {
    add(0, `<text x="48" y="${y}" fill="#8b949e" font-size="12" font-family="${FONT}">(none found)</text>`);
    y += 20;
  }
  for (const s of skills) {
    add(
      0,
      `<text x="48" y="${y}" fill="#8b949e" font-size="12" font-family="${FONT}">${escapeXml(s.name)}${s.missingDescription ? "  ·  no description" : ""}  ·  ${commas(s.bodyTokens)} body</text>`,
    );
    y += 20;
  }

  if (plan.length) {
    y += 16;
    add(0, `<text x="48" y="${y}" fill="#e6edf3" font-size="13" font-weight="700" font-family="${FONT}">PLAN</text>`);
    y += 22;
    plan.slice(0, 4).forEach((item, i) => {
      add(
        0,
        `<text x="48" y="${y}" fill="#e3b341" font-size="13" font-family="${FONT}">${i + 1}. ${escapeXml(truncate(item.title, 88))}</text>`,
      );
      y += 24;
    });
  } else if (roastLines.length) {
    y += 16;
    add(0, `<text x="48" y="${y}" fill="#e6edf3" font-size="13" font-weight="700" font-family="${FONT}">ROAST</text>`);
    y += 22;
    for (const line of roastLines) {
      add(
        0,
        `<text x="48" y="${y}" fill="#e3b341" font-size="13" font-family="${FONT}">→  ${escapeXml(truncate(line, 90))}</text>`,
      );
      y += 24;
    }
  }

  if (overlaps.length) {
    y += 12;
    add(0, `<text x="48" y="${y}" fill="#e6edf3" font-size="13" font-weight="700" font-family="${FONT}">OVERLAP</text>`);
    y += 22;
    for (const p of overlaps.slice(0, 3)) {
      add(
        0,
        `<text x="48" y="${y}" fill="#8b949e" font-size="12" font-family="${FONT}">${Math.round(p.score * 100)}%  ${escapeXml(p.a.name)}  ↔  ${escapeXml(p.b.name)}</text>`,
      );
      y += 20;
    }
  }

  y += 28;
  add(
    0,
    `<text x="48" y="${y}" fill="#6e7681" font-size="11" font-family="${FONT}">chars/4 estimates · MCP schemas and chat are not in session tax · github.com/Bender1011001/context-tax</text>`,
  );
  const height = y + 32;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${height}" viewBox="0 0 880 ${height}" role="img" aria-label="context-tax report">
  <rect width="880" height="${height}" rx="24" fill="#0d1117"/>
  <rect x="1" y="1" width="878" height="${height - 2}" rx="23" fill="none" stroke="#30363d"/>
  ${parts.join("\n")}
</svg>
`;
}

export function renderBadgeSvg(report, { grade } = {}) {
  const label = "context-tax";
  const value = `${grade.letter} · ${commas(report.totals.sessionTax)}`;
  const fill = gradeFillColor(grade.letter);
  const valueWidth = 14 + value.length * 7.2;
  const labelWidth = 92;
  const width = labelWidth + valueWidth;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${label}: ${escapeXml(value)}">
  <rect width="${width}" height="20" rx="3" fill="#555"/>
  <rect x="${labelWidth}" width="${valueWidth}" height="20" rx="3" fill="${fill}"/>
  <rect x="${labelWidth}" width="4" height="20" fill="${fill}"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="14">${label}</text>
    <text x="${labelWidth + valueWidth / 2}" y="14">${escapeXml(value)}</text>
  </g>
</svg>
`;
}

function gradeFillColor(letter) {
  if (letter === "A") return "#3fb950";
  if (letter === "B") return "#39d2c0";
  if (letter === "C") return "#d29922";
  if (letter === "D") return "#db6d28";
  return "#f85149";
}

function truncate(s, n) {
  const str = String(s ?? "");
  if (str.length <= n) return str;
  return str.slice(0, n - 1) + "…";
}

function escapeXml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
