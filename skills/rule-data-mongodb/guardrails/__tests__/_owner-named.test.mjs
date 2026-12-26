/** Red suite for mongodb-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongodb-owner-named");
assert.ok(rule, "rule not found: mongodb-owner-named");
const check = (code, fileName = "skills/rule-data-mongodb/SKILL.md") => rule.check(code, { fileName });
test("mongodb-owner-named rejects sections delegating validation, pooling or migration without an owner", () => {
  for (const code of ["## Security\n\nValidate user input and guard against injection.\n", "## Connection Pooling\n\nSize pools for the workload.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("mongodb-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Security\n\nValidation stays with rule-data-validation; injection follows inherited `parameterized-queries`.\n").pass, true);
  assert.match(check("## Security\n\nNo owner.\n", "README.md").note, /skip/i);
});
