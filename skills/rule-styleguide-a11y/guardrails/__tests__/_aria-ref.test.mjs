/** Red suite for a11y-aria-ref: labelledby, controls and describedby point at real ids. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-a11y")?.guardrails ?? []).find((entry) => entry.id === "a11y-aria-ref");
assert.ok(rule, "rule not found: a11y-aria-ref");

const html = (code, fileName = "page.html") => rule.check(code, { fileName });

test("a11y-aria-ref passes references to rendered ids and dynamic targets", () => {
  for (const code of [
    '<span id="label">Save</span><button aria-labelledby="label">Go</button>',
    '<input aria-describedby="hint help"><p id="hint">Hint</p><p id="help">Help</p>',
    '<button aria-controls="panel">Toggle</button><section id="panel"></section>',
    "<button aria-labelledby={dynamicId}>Go</button>",
    '<span id="a">A</span><span id="b">B</span><button aria-labelledby="a b">Go</button>',
  ]) {
    assert.equal(html(code).pass, true, code);
  }
});

test("a11y-aria-ref rejects each attribute pointing at a missing id", () => {
  for (const [code, expected] of [
    ['<button aria-labelledby="missing">Go</button>', /aria-labelledby.*missing/u],
    ['<input aria-describedby="hint">', /aria-describedby.*hint/u],
    ['<button aria-controls="panel-1 panel-2">Go</button><section id="panel-1"></section>', /aria-controls.*panel-2/u],
  ]) {
    const report = html(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});

test("a11y-aria-ref ignores strings, template literals and framework props", () => {
  const code = [
    "const sample = '<button aria-labelledby=\"missing\">Go</button>';",
    'const template = `<input aria-describedby="missing">`;',
    '<Widget aria-labelledby="missing" aria-controls="missing" />',
    "<div data-x='<button aria-describedby=\"missing\">'></div>",
  ].join("\n");
  assert.equal(html(code, "View.tsx").pass, true);
});
