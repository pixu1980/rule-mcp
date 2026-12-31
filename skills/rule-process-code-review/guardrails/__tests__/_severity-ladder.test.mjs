/** Red suite for review-severity-ladder: the three stored values and the three reviewer names are valid. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-code-review")?.guardrails ?? []).find((entry) => entry.id === "review-severity-ladder");
assert.ok(rule, "rule not found: review-severity-ladder");

const table = (...severities) =>
  [
    "# Review",
    "",
    "| Finding | Severity | Status | Evidence | Summary |",
    "| --- | --- | --- | --- | --- |",
    ...severities.map((severity, index) => `| F${index + 1} | ${severity} | open | docs/a.md | Summary |`),
    "",
  ].join("\n");

const legacy = [
  "| id | Severity | Finding | Evidence | Fix | Branch |",
  "| --- | --- | --- | --- | --- | --- |",
  "| F1 | blocker | Legacy record | section 8, M2 | later | ge |",
  "",
].join("\n");

test("review-severity-ladder accepts the six values and leaves legacy audit tables alone", () => {
  assert.equal(rule.check(table("high", "medium", "low", "blocking", "non-blocking", "question"), { fileName: "docs/reviews/security.md" }).pass, true);
  assert.equal(rule.check(legacy, { fileName: "docs/reviews/plan-graph.md" }).pass, true);
  assert.match(rule.check(treeOnly(), { fileName: "docs/reviews/security.md" }).note, /skip/i);
});

function treeOnly() {
  return "| Field | Value |\n| --- | --- |\n| Role | security |\n";
}

test("review-severity-ladder rejects a value outside the six", () => {
  for (const bad of ["critical", "info", ""]) {
    const report = rule.check(table(bad), { fileName: "docs/reviews/security.md" });

    assert.equal(report.pass, false, `${bad || "empty"} must fail`);
    assert.match(report.detail.join(" "), /severity/i);
  }
});
