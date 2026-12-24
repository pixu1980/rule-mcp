/** Red suite for baseline-vague: a support claim names a state or a browser set. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-baseline")?.guardrails ?? []).find((entry) => entry.id === "baseline-vague");
assert.ok(rule, "rule not found: baseline-vague");

const md = (code, fileName = "guide.md") => rule.check(code, { fileName });

test("baseline-vague passes states, named browser sets and unrelated baseline prose", () => {
  for (const code of [
    "Container queries are widely available.\n",
    "They are available in every Baseline browser.\n",
    "Anchor positioning is supported in Chrome, Edge, Firefox and Safari.\n",
    "Use container queries when the component owns its width.\n",
    "The dependency baseline was set in March 2024.\n",
    "The baseline rate improved this quarter.\n",
    "`baseline-vague` rejects blanket support claims.\n",
    "```md\nContainer queries work in today's browsers.\n```\n",
  ]) {
    assert.equal(md(code).pass, true, code);
  }
  assert.match(md("Container queries work in today's browsers.\n", "code.js").note, /skip/i);
});

test("baseline-vague rejects blanket claims naming no state and no browser set", () => {
  for (const code of [
    "Container queries work in today's browsers.\n",
    "Anchor positioning works everywhere.\n",
    "Customizable select is available in all browsers.\n",
    "OffscreenCanvas is supported in every browser.\n",
  ]) {
    const report = md(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /blanket|state|browser set|vague/i);
  }
});
