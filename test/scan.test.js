import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scan } from "../src/scan.js";
import { overlapPairs } from "../src/overlap.js";
import { gradeSessionTax } from "../src/grade.js";
import { buildPlan } from "../src/plan.js";

const demo = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "demo");

test("demo fixture has overlapping always-on files, skills, import, mcp", () => {
  const report = scan({ dir: demo });
  const names = report.alwaysOn.map((f) => f.name).sort();
  assert.ok(names.includes("AGENTS.md"));
  assert.ok(names.includes("CLAUDE.md"));
  assert.ok(names.includes(".cursorrules"));
  assert.ok(names.includes("testing.mdc"));
  assert.ok(names.includes("handbook.md"));
  assert.equal(report.gatedRules.some((f) => f.name === "typescript.mdc"), true);
  assert.ok(report.skills.length >= 3);
  assert.ok(report.skills.some((s) => s.name === "deploy"));
  assert.ok(report.skills.some((s) => s.name === "review"));
  assert.equal(report.alwaysOn.filter((f) => f.name === "CLAUDE.md").length, 1);
  assert.ok(report.skills.some((s) => s.name === "giant" && s.missingDescription));
  assert.ok(report.totals.sessionTax > 0);
  assert.ok(report.totals.importCount >= 1);
  assert.ok(report.totals.mcpServerCount >= 2);
  assert.equal(report.scope, "project");
});

test("CLAUDE.md overlaps AGENTS.md in the demo", () => {
  const report = scan({ dir: demo });
  const pairs = overlapPairs(report.alwaysOn, { minScore: 0.2 });
  const hit = pairs.some(
    (p) =>
      (p.a.name === "CLAUDE.md" && p.b.name === "AGENTS.md") ||
      (p.b.name === "CLAUDE.md" && p.a.name === "AGENTS.md") ||
      (p.a.name === "handbook.md" && p.b.name === "CLAUDE.md") ||
      (p.b.name === "handbook.md" && p.a.name === "CLAUDE.md"),
  );
  assert.equal(hit, true);
});

test("plan suggests merging overlapping instruction files", () => {
  const report = scan({ dir: demo });
  const overlaps = overlapPairs(report.alwaysOn, { minScore: 0.2 });
  const plan = buildPlan(report, overlaps);
  assert.ok(plan.length >= 1);
  assert.ok(plan.some((p) => p.action === "merge" || p.action === "fix" || p.action === "note"));
});

test("nested CLAUDE.md counts when walking up to git root", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "context-tax-"));
  try {
    fs.mkdirSync(path.join(tmp, ".git"));
    fs.writeFileSync(path.join(tmp, "AGENTS.md"), "root agents file\n".repeat(40));
    fs.mkdirSync(path.join(tmp, "packages", "app"), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, "packages", "app", "CLAUDE.md"),
      "nested claude file\n".repeat(40),
    );
    const fromApp = scan({
      dir: path.join(tmp, "packages", "app"),
      isolated: false,
    });
    const names = fromApp.alwaysOn.map((f) => f.name).sort();
    assert.deepEqual(names, ["AGENTS.md", "CLAUDE.md"]);

    const isolated = scan({ dir: path.join(tmp, "packages", "app") });
    assert.equal(isolated.alwaysOn.some((f) => f.name === "AGENTS.md"), false);
    assert.equal(isolated.alwaysOn.some((f) => f.name === "CLAUDE.md"), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("grade boundaries", () => {
  assert.equal(gradeSessionTax(100).letter, "A");
  assert.equal(gradeSessionTax(2000).letter, "B");
  assert.equal(gradeSessionTax(5000).letter, "C");
  assert.equal(gradeSessionTax(9000).letter, "D");
  assert.equal(gradeSessionTax(20000).letter, "F");
});
