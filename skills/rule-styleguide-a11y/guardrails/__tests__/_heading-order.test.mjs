/** Red suite for a11y-heading-order: a heading level never skips one. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-a11y")?.guardrails ?? []).find((entry) => entry.id === "a11y-heading-order");
assert.ok(rule, "rule not found: a11y-heading-order");

const html = (code, fileName = "page.html") => rule.check(code, { fileName });

test("a11y-heading-order passes increasing headings by one and native/ARIA mixes", () => {
  for (const code of [
    "<h1>A</h1><h2>B</h2><h3>C</h3>",
    "<h2>A</h2><h3>B</h3>",
    "<h1>A</h1><h2>B</h2><h2>C</h2>",
    '<h1>A</h1><div role="heading" aria-level="2">B</div>',
    "<h1>A</h1><h3>Preview inside a template</h3>".replace("</h3>", "</h3>").replace("<h3>Preview inside a template</h3>", "<p>Preview</p>"),
  ]) {
    assert.equal(html(code).pass, true, code);
  }
});

test("a11y-heading-order rejects a level that skips one", () => {
  for (const [code, expected] of [
    ["<h1>A</h1><h3>C</h3>", /1.*3|skip/u],
    ["<h2>A</h2><h4>B</h4>", /2.*4|skip/u],
    ['<h1>A</h1><div role="heading" aria-level="3">C</div>', /1.*3|skip/u],
  ]) {
    const report = html(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});

test("a11y-heading-order ignores headings inside strings, templates and framework props", () => {
  const code = ['const sample = "<h1>A</h1><h4>Skip</h4>";', "const template = `<h1>A</h1><h5>Skip</h5>`;", '<Widget heading="<h1>A</h1><h6>Skip</h6>" />'].join("\n");
  assert.equal(html(code, "View.tsx").pass, true);
});
