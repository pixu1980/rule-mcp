/** Red suite for express-owner-named: delegating sections name their owners. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-express")?.guardrails ?? []).find((entry) => entry.id === "express-owner-named");
assert.ok(rule, "rule not found: express-owner-named");
const check = (code, fileName = "skills/rule-backend-express/SKILL.md") => rule.check(code, { fileName });
test("express-owner-named rejects validation, pooling and layout sections without an owner", () => {
  for (const code of [
    "## Express Request Validation\n\n- Validate req.body with zod schemas\n",
    "## Express Layered Architecture\n\nroutes -> handlers -> services -> repositories\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("express-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Express Request Validation\n\nSchemas stay with rule-data-validation; boundary hardening is owned by rule-backend-security.\n").pass, true);
  assert.match(check("## Express Request Validation\n\nNo owner.\n", "README.md").note, /skip/i);
});
