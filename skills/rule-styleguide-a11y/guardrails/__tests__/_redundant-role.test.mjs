/** Red suite for a11y-redundant-role: native elements do not repeat their own role. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-a11y")?.guardrails ?? []).find((entry) => entry.id === "a11y-redundant-role");
assert.ok(rule, "rule not found: a11y-redundant-role");

const html = (code, fileName = "page.html") => rule.check(code, { fileName });

test("a11y-redundant-role passes native elements without redundant roles and custom roles on divs", () => {
  for (const code of [
    "<button>Save</button>",
    '<nav><a href="/">Home</a></nav>',
    '<div role="button" tabindex="0">Save</div>',
    '<img src="x.png" alt="" role="presentation">',
    '<a href="/x">Link</a>',
  ]) {
    assert.equal(html(code).pass, true, code);
  }
});

test("a11y-redundant-role rejects role equal to native semantics", () => {
  for (const [code, expected] of [
    ['<button role="button">Save</button>', /button/u],
    ['<nav role="navigation">Home</nav>', /navigation/u],
    ['<h2 role="heading">Title</h2>', /heading/u],
    ['<main role="main">Content</main>', /main/u],
    ['<input type="checkbox" role="checkbox">', /checkbox/u],
    ['<a href="/x" role="link">Link</a>', /link/u],
  ]) {
    const report = html(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});

test("a11y-redundant-role ignores ARIA in strings, template literals and framework props", () => {
  const code = ["const sample = '<button role=\"button\">Save</button>';", 'const template = `<nav role="navigation">Home</nav>`;', '<Widget role="button" />'].join("\n");
  assert.equal(html(code, "View.tsx").pass, true);
});
