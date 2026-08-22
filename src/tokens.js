/**
 * Honest, keyless token estimate.
 *
 * This is not a tokenizer. It is chars/4, which tracks cl100k-ish English
 * markdown well enough to rank files and catch bloat. Labeled "est." everywhere
 * we print it. For invoices, ask your provider.
 */
export function estimateTokens(text) {
  if (!text) return 0;
  const chars = [...String(text)].length;
  if (chars === 0) return 0;
  return Math.max(1, Math.ceil(chars / 4));
}

export function stripBom(text) {
  return String(text ?? "").replace(/^\uFEFF/, "");
}

export function parseFrontmatter(text) {
  const source = stripBom(text);
  if (!source.startsWith("---")) {
    return { attrs: {}, body: source, frontmatter: "" };
  }
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { attrs: {}, body: source, frontmatter: "" };
  }
  return {
    attrs: parseSimpleYaml(match[1]),
    body: source.slice(match[0].length),
    frontmatter: match[1],
  };
}

function parseSimpleYaml(raw) {
  const attrs = {};
  const lines = String(raw).split(/\r?\n/);
  let currentKey = null;
  let currentLines = [];

  const flush = () => {
    if (!currentKey) return;
    const joined = currentLines.join(" ").trim();
    attrs[currentKey] = coerce(joined);
    currentKey = null;
    currentLines = [];
  };

  for (const line of lines) {
    const keyVal = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (keyVal && !line.startsWith(" ") && !line.startsWith("\t")) {
      flush();
      currentKey = keyVal[1];
      const rest = keyVal[2];
      if (rest === "|" || rest === ">" || rest === "") {
        currentLines = [];
      } else {
        currentLines = [rest];
      }
      continue;
    }
    if (currentKey && (/^\s+/.test(line) || line.startsWith("- "))) {
      currentLines.push(line.trim().replace(/^-\s*/, ""));
      continue;
    }
    if (currentKey) currentLines.push(line.trim());
  }
  flush();
  return attrs;
}

function coerce(value) {
  const unquoted = value.replace(/^["']|["']$/g, "").trim();
  if (/^(true|yes)$/i.test(unquoted)) return true;
  if (/^(false|no)$/i.test(unquoted)) return false;
  if (/^-?\d+$/.test(unquoted)) return Number(unquoted);
  return unquoted;
}

/** Claude-style @path imports. Files only (extension or ./). Not @handles. */
export function extractAtImports(text) {
  const found = new Set();
  const re = /(?:^|[\s(`])@(\.?\.?\/?[\w][\w./\-]*\.(?:md|mdc|txt|json|yml|yaml))\b/gi;
  const source = stripBom(text);
  let m;
  while ((m = re.exec(source))) {
    found.add(m[1].replace(/\\/g, "/"));
  }
  return [...found];
}

export function skillCatalogTokens(attrs) {
  const name = String(attrs.name ?? "");
  const description = String(attrs.description ?? "");
  const combined = `${name}\n${description}`.trim();
  if (!combined) return 80;
  return Math.max(40, estimateTokens(combined));
}
