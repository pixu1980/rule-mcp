/** Red suite for graphql-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "graphql-owner-named");
assert.ok(rule, "rule not found: graphql-owner-named");
const check = (code, fileName = "skills/rule-backend-graphql/SKILL.md") => rule.check(code, { fileName });
test("graphql-owner-named rejects auth, validation and pooling sections without an owner", () => {
  for (const code of [
    "## 2. Keep resolvers thin and authorize at the boundary\n\nCheck roles inside every resolver.\n",
    "## Input Validation\n\nValidate every input object before calling a service.\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("graphql-owner-named accepts named owners and skips other docs", () => {
  assert.equal(
    check("## 2. Keep resolvers thin and authorize at the boundary\n\nBoundary authorization contract is owned here; transport hardening stays with rule-backend-security.\n").pass,
    true,
  );
  assert.match(check("## 2. Authorization\n\nNo owner.\n", "README.md").note, /skip/i);
});
