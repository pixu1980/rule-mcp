/** Red suite for fastify-heading-names-framework: headings name Fastify, not siblings. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-fastify")?.guardrails ?? []).find((entry) => entry.id === "fastify-heading-names-framework");
assert.ok(rule, "rule not found: fastify-heading-names-framework");
const check = (code, fileName = "skills/rule-backend-fastify/SKILL.md") => rule.check(code, { fileName });
test("fastify-heading-names-framework rejects headings naming another framework", () => {
  for (const code of ["## NestJS Testing\n\n- app.inject() for integration tests\n", "## Express Middleware\n\n- hooks lifecycle\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /heading|framework|Fastify|NestJS|Express/i);
  }
});
test("fastify-heading-names-framework accepts Fastify headings and skips other docs", () => {
  assert.equal(check("## Fastify Testing\n\n- app.inject() for integration tests\n").pass, true);
  assert.match(check("## NestJS Testing\n", "README.md").note, /skip/i);
});
