import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "../src/cli.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const bin = path.join(root, "bin", "context-tax.js");
const demo = path.join(root, "fixtures", "demo");

test("parseArgs", () => {
  const args = parseArgs(["./src", "--json", "--budget", "4000", "--global"]);
  assert.equal(args.dir, "./src");
  assert.equal(args.json, true);
  assert.equal(args.budget, 4000);
  assert.equal(args.globalOnly, true);
  assert.equal(parseArgs(["--local"]).local, true);
});

test("CLI prints session tax for the demo fixture", () => {
  const result = spawnSync(process.execPath, [bin, demo, "--local", "--plain", "--no-color"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /session tax/);
  assert.match(result.stdout, /ALWAYS-ON/);
  assert.match(result.stdout, /CLAUDE.md/);
  assert.match(result.stdout, /PLAN/);
});

test("CLI --budget fails when tax is high", () => {
  const result = spawnSync(
    process.execPath,
    [bin, demo, "--local", "--plain", "--budget", "1", "--json"],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 2);
  const json = JSON.parse(result.stdout);
  assert.ok(json.totals.sessionTax > 1);
  assert.equal(json.grade.letter.length, 1);
  assert.ok(Array.isArray(json.plan));
  assert.ok(json.totals.mcpServerCount >= 2);
});
