/** Red suite for baseline-no-date: support claims cite a state, never a month and year. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-baseline")?.guardrails ?? []).find((entry) => entry.id === "baseline-no-date");
assert.ok(rule, "rule not found: baseline-no-date");

const md = (code, fileName = "guide.md") => rule.check(code, { fileName });

test("baseline-no-date passes state words, non-support prose and code fences", () => {
  for (const code of [
    "Container queries are widely available; a component can respond to its width.\n",
    "Anchor positioning is newly available in every Baseline browser.\n",
    "The dependency baseline was set in March 2024.\n",
    "The baseline rate changed in March 2024.\n",
    "`baseline-no-date` rejects support claims dated March 2024.\n",
    "```md\nContainer queries had support in March 2023.\n```\n",
  ]) {
    assert.equal(md(code).pass, true, code);
  }
  assert.match(md("Container queries are widely available since March 2023.\n", "code.js").note, /skip/i);
});

test("baseline-no-date rejects a support claim citing a month and a year", () => {
  for (const [code, expected] of [
    ["Container queries are widely available since March 2023.\n", /March 2023/u],
    ["Anchor positioning has been supported in every browser since Oct 2024.\n", /Oct 2024/u],
    ["Customizable select is available as of January 2025.\n", /January 2025/u],
  ]) {
    const report = md(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});
