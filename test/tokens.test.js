import test from "node:test";
import assert from "node:assert/strict";
import { estimateTokens, parseFrontmatter, skillCatalogTokens } from "../src/tokens.js";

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

test("skillCatalogTokens has a floor", () => {
  assert.ok(skillCatalogTokens({}) >= 40);
  assert.ok(skillCatalogTokens({ name: "x", description: "y".repeat(400) }) > 80);
});
