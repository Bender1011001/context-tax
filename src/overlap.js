export function overlapPairs(files, { minScore = 0.18, limit = 5 } = {}) {
  const docs = files.filter((f) => f.text && f.tokens >= 80);
  const pairs = [];
  for (let i = 0; i < docs.length; i++) {
    const a = shingles(docs[i].text);
    for (let j = i + 1; j < docs.length; j++) {
      const b = shingles(docs[j].text);
      const score = jaccard(a, b);
      if (score < minScore) continue;
      pairs.push({
        a: docs[i],
        b: docs[j],
        score,
      });
    }
  }
  pairs.sort((x, y) => y.score - x.score);
  return pairs.slice(0, limit);
}

export function shingles(text, n = 3) {
  const words = String(text)
    .toLowerCase()
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const set = new Set();
  if (words.length < n) {
    if (words.length) set.add(words.join(" "));
    return set;
  }
  for (let i = 0; i <= words.length - n; i++) {
    set.add(words.slice(i, i + n).join(" "));
  }
  return set;
}

export function jaccard(a, b) {
  if (!a.size && !b.size) return 0;
  let inter = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const x of small) {
    if (large.has(x)) inter++;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}
