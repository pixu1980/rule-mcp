/** Red suite for fastify-schema-every-route: inline routes declare a schema. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-fastify")?.guardrails ?? []).find((entry) => entry.id === "fastify-schema-every-route");
assert.ok(rule, "rule not found: fastify-schema-every-route");
const check = (code, fileName = "src/routes/users.ts") => rule.check(code, { fileName });
test("fastify-schema-every-route rejects inline routes without schema", () => {
  for (const code of ['fastify.get("/users", async (req, reply) => db.findUsers());\n', 'fastify.post("/users", async (req, reply) => reply.send(req.body));\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /schema|route|validation/i);
  }
});
test("fastify-schema-every-route accepts inline routes with schema and skips docs", () => {
  assert.equal(check('fastify.get("/users", { schema: { response: { 200: { type: "array" } } } }, async (req, reply) => db.findUsers());\n').pass, true);
  assert.match(check('fastify.get("/users", async () => []);\n', "README.md").note, /skip/i);
});
