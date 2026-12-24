/** Red suite for review-finding-table: findings tables keep columns and summaries, with two-table docs safe. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-code-review")?.guardrails ?? []).find((entry) => entry.id === "review-finding-table");
assert.ok(rule, "rule not found: review-finding-table");

const doc = (...rows) => ["# Review", "", "| Finding | Severity | Status | Evidence | Summary |", "| --- | --- | --- | --- | --- |", ...rows, ""].join("\n");
const good = doc("| F1 | high | open | docs/audits/a.md#f1 | A real finding |");
const twoTables = ["# Review", "", "| Field | Value |", "| --- | --- |", "| Role | security |", "", good, "| Severity | Count |", "| --- | --- |", "| high | 1 |"].join("\n");

const legacy = [
  "| id | Severity | Finding | Evidence | Fix | Branch |",
  "| --- | --- | --- | --- | --- | --- |",
  "| F1 | blocker | Legacy audit record | section 8, M2 | apply later | ge |",
  "",
].join("\n");
const followUp = `${good}\n| Finding | Resolution |\n| --- | --- |\n| F1 | fixed |\n`;

test("review-finding-table passes a findings table, a document with two tables, a follow-up table and a legacy audit table", () => {
  assert.equal(rule.check(good, { fileName: "docs/reviews/security.md" }).pass, true);
  assert.equal(rule.check(twoTables, { fileName: "docs/reviews/security.md" }).pass, true);
  assert.equal(rule.check(followUp, { fileName: "docs/reviews/security.md" }).pass, true);
  assert.equal(rule.check(legacy, { fileName: "docs/reviews/plan-graph.md" }).pass, true);
  assert.match(rule.check("| A | B |\n| - | - |\n| 1 | 2 |\n", { fileName: "README.md" }).note, /skip/i);
});

test("review-finding-table rejects a missing column and an empty summary", () => {
  const missing = rule.check(["| Finding | Severity | Status | Evidence |", "| --- | --- | --- | --- |", "| F1 | high | open | a |", ""].join("\n"), {
    fileName: "docs/reviews/security.md",
  });
  const empty = rule.check(doc("| F1 | high | open | a |  |"), { fileName: "docs/reviews/security.md" });

  assert.equal(missing.pass, false);
  assert.match(missing.detail.join(" "), /Summary/);
  assert.equal(empty.pass, false);
  assert.match(empty.detail.join(" "), /summary/i);
});
