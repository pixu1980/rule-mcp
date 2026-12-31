/** Red suite for nestjs-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-nestjs")?.guardrails ?? []).find((entry) => entry.id === "nestjs-owner-named");
assert.ok(rule, "rule not found: nestjs-owner-named");
const check = (code, fileName = "skills/rule-backend-nestjs/SKILL.md") => rule.check(code, { fileName });
test("nestjs-owner-named rejects validation, pooling and testing sections without an owner", () => {
  for (const code of ["## NestJS Testing\n\n- Coverage targets: unit 80%, integration 60%\n", "## Validation and Pooling\n\n- Validate DTOs and pool database connections\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("nestjs-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## NestJS Testing\n\nRunner and coverage policy belong to rule-devops-testing; keep only Test.createTestingModule().\n").pass, true);
  assert.match(check("## NestJS Testing\n\nNo owner.\n", "README.md").note, /skip/i);
});
