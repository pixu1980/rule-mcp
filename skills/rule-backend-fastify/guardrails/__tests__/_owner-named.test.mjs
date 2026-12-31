/** Red suite for fastify-owner-named: delegating sections name their owners. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-fastify")?.guardrails ?? []).find((entry) => entry.id === "fastify-owner-named");
assert.ok(rule, "rule not found: fastify-owner-named");
const check = (code, fileName = "skills/rule-backend-fastify/SKILL.md") => rule.check(code, { fileName });
test("fastify-owner-named rejects sections delegating pooling, validation or logging without an owner", () => {
  for (const code of [
    "## Fastify Schema Validation & Serialization\n\n- Use JSON Schema for validation\n",
    "## Fastify Performance Tuning\n\n- Keep-alive connections for higher throughput\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("fastify-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Fastify Schema Validation & Serialization\n\nFormats stay with rule-data-validation; logging with rule-devops-observability.\n").pass, true);
  assert.match(check("## Fastify Performance Tuning\n\nNo owner.\n", "README.md").note, /skip/i);
});
