/** Red suite for fastify-plugin-encapsulation: shared state stays in fastify-plugin. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-fastify")?.guardrails ?? []).find((entry) => entry.id === "fastify-plugin-encapsulation");
assert.ok(rule, "rule not found: fastify-plugin-encapsulation");
const check = (code, fileName = "src/plugins/db.ts") => rule.check(code, { fileName });
test("fastify-plugin-encapsulation rejects decorators outside fastify-plugin", () => {
  const report = check('fastify.decorate("db", dbPool);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /plugin|encapsulation|decorate|fastify-plugin/i);
});
test("fastify-plugin-encapsulation accepts a fastify-plugin wrapper and skips docs", () => {
  assert.equal(check('import fp from "fastify-plugin";\nexport default fp(async (fastify) => { fastify.decorate("db", dbPool); });\n').pass, true);
  assert.match(check('fastify.decorate("db", dbPool);\n', "README.md").note, /skip/i);
});
