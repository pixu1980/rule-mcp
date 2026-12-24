/** Red suite for a11y-landmark-unique: one main and one banner landmark per page. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-a11y")?.guardrails ?? []).find((entry) => entry.id === "a11y-landmark-unique");
assert.ok(rule, "rule not found: a11y-landmark-unique");

const html = (code, fileName = "page.html") => rule.check(code, { fileName });

test("a11y-landmark-unique passes one main and one banner, including nested article headers", () => {
  for (const code of [
    "<header>Site</header><main><h1>A</h1></main>",
    '<div role="banner">Site</div><div role="main">Content</div>',
    "<header>Site</header><main><article><header><h2>Article</h2></header></article></main>",
    "<main><h1>A</h1></main>",
  ]) {
    assert.equal(html(code).pass, true, code);
  }
});

test("a11y-landmark-unique rejects two main or two banner landmarks", () => {
  for (const [code, expected] of [
    ["<main>One</main><main>Two</main>", /main/u],
    ["<header>One</header><header>Two</header>", /banner/u],
    ['<div role="main">One</div><main>Two</main>', /main/u],
    ['<div role="banner">One</div><header>Two</header>', /banner/u],
  ]) {
    const report = html(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});

test("a11y-landmark-unique ignores landmarks inside strings, templates and framework props", () => {
  const code = [
    'const sample = "<main>One</main><main>Two</main>";',
    "const template = `<header>One</header><header>Two</header>`;",
    '<Widget main component="<main>One</main>" />',
  ].join("\n");
  assert.equal(html(code, "View.tsx").pass, true);
});
