/** Red suite for fastify-route-schema (retained backlog): fastify.route declares a schema. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-fastify")?.guardrails ?? []).find((entry) => entry.id === "fastify-route-schema");
assert.ok(rule, "rule not found: fastify-route-schema");
const check = (code, fileName = "src/routes/users.ts") => rule.check(code, { fileName });
test("fastify-route-schema rejects a fastify.route object with no schema", () => {
  const report = check('fastify.route({ method: "GET", url: "/users", handler: async () => db.findUsers() });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /schema|route/i);
});
test("fastify-route-schema accepts a route with a schema block and skips docs", () => {
  assert.equal(check('fastify.route({ method: "GET", url: "/users", schema: { querystring: { type: "object" } }, handler: async () => db.findUsers() });\n').pass, true);
  assert.match(check('fastify.route({ method: "GET", url: "/" });\n', "README.md").note, /skip/i);
});
