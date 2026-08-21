import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scan } from "../src/scan.js";
import { overlapPairs } from "../src/overlap.js";
import { gradeSessionTax } from "../src/grade.js";

const demo = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "demo");

test("demo fixture has overlapping always-on files and mixed skills", () => {
  const report = scan({ dir: demo });
  const names = report.alwaysOn.map((f) => f.name).sort();
  assert.ok(names.includes("AGENTS.md"));
  assert.ok(names.includes("CLAUDE.md"));
  assert.ok(names.includes(".cursorrules"));
  assert.ok(names.includes("testing.mdc"));
  assert.equal(report.gatedRules.some((f) => f.name === "typescript.mdc"), true);
  assert.ok(report.skills.length >= 3);
  assert.ok(report.skills.some((s) => s.name === "deploy"));
  assert.ok(report.skills.some((s) => s.name === "review"));
  assert.equal(report.alwaysOn.filter((f) => f.name === "CLAUDE.md").length, 1);
  assert.ok(report.skills.some((s) => s.name === "giant" && s.missingDescription));
  assert.ok(report.totals.sessionTax > 0);
  assert.ok(report.totals.bodyTokens > report.totals.catalogTokens);
});

test("CLAUDE.md overlaps AGENTS.md in the demo", () => {
  const report = scan({ dir: demo });
  const pairs = overlapPairs(report.alwaysOn, { minScore: 0.2 });
  const hit = pairs.some(
    (p) =>
      (p.a.name === "CLAUDE.md" && p.b.name === "AGENTS.md") ||
      (p.b.name === "CLAUDE.md" && p.a.name === "AGENTS.md"),
  );
  assert.equal(hit, true);
});

test("grade boundaries", () => {
  assert.equal(gradeSessionTax(100).letter, "A");
  assert.equal(gradeSessionTax(2000).letter, "B");
  assert.equal(gradeSessionTax(5000).letter, "C");
  assert.equal(gradeSessionTax(9000).letter, "D");
  assert.equal(gradeSessionTax(20000).letter, "F");
});
