/** Red suite for baseline-state-annotation: a curated feature recommendation names its state. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-baseline")?.guardrails ?? []).find((entry) => entry.id === "baseline-state-annotation");
assert.ok(rule, "rule not found: baseline-state-annotation");

const md = (code, fileName = "guide.md") => rule.check(code, { fileName });

test("baseline-state-annotation passes annotated features and non-recommendation prose", () => {
  for (const code of [
    "Container queries are widely available: a component can respond to its width.\n",
    "Anchor positioning is newly available, so a fallback may be needed.\n",
    "Customizable `<select>` has limited availability; use it as enhancement.\n",
    "OffscreenCanvas is widely available in every Baseline browser.\n",
    "Use flexbox for layout.\n",
    "The dependency baseline was set in March 2024.\n",
    "```md\nUse container queries in this sample.\n```\n",
  ]) {
    assert.equal(md(code).pass, true, code);
  }
  assert.match(md("Use container queries for responsive cards.\n", "code.js").note, /skip/i);
});

test("baseline-state-annotation rejects featured recommendations without a state", () => {
  for (const code of [
    "Use container queries for responsive cards without media queries.\n",
    "Prefer customizable select for styled options.\n",
    "Reach for anchor positioning when placing popovers.\n",
    "Adopt OffscreenCanvas for canvas rendering in workers.\n",
  ]) {
    const report = md(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /widely available|newly available|limited availability|state/i);
  }
});
