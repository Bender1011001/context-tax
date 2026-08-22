import test from "node:test";
import assert from "node:assert/strict";
import { estimateTokens, extractAtImports, parseFrontmatter, skillCatalogTokens } from "../src/tokens.js";

test("estimateTokens is chars/4 rounded up", () => {
  assert.equal(estimateTokens(""), 0);
  assert.equal(estimateTokens("abcd"), 1);
  assert.equal(estimateTokens("abcde"), 2);
});

test("parseFrontmatter reads name and description", () => {
  const { attrs, body } = parseFrontmatter(
    "---\nname: deploy\ndescription: Ship it\nalwaysApply: true\n---\n\n# Hello\n",
  );
  assert.equal(attrs.name, "deploy");
  assert.equal(attrs.description, "Ship it");
  assert.equal(attrs.alwaysApply, true);
  assert.match(body, /# Hello/);
});

test("parseFrontmatter strips a UTF-8 BOM", () => {
  const { attrs } = parseFrontmatter(
    "\uFEFF---\nname: bom\ndescription: still parses\n---\n\nbody\n",
  );
  assert.equal(attrs.name, "bom");
  assert.equal(attrs.description, "still parses");
});

test("extractAtImports finds files not @handles", () => {
  const found = extractAtImports("@AGENTS.md\nsee @octocat and @docs/guide.md please\n");
  assert.ok(found.includes("AGENTS.md"));
  assert.ok(found.includes("docs/guide.md"));
  assert.equal(found.some((p) => p === "octocat"), false);
});

test("skillCatalogTokens has a floor", () => {
  assert.ok(skillCatalogTokens({}) >= 40);
  assert.ok(skillCatalogTokens({ name: "x", description: "y".repeat(400) }) > 80);
});
