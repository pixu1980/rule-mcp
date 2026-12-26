/** Red suite for hono-middleware-order: auth and validation run before routes. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-hono")?.guardrails ?? []).find((entry) => entry.id === "hono-middleware-order");
assert.ok(rule, "rule not found: hono-middleware-order");
const check = (code, fileName = "src/routes/users.ts") => rule.check(code, { fileName });
test("hono-middleware-order rejects auth or validation registered after a route", () => {
  const report = check('app.get("/api/users", (c) => c.json({ user: c.get("user") }));\napp.use("/api/*", authMiddleware);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /middleware|order|auth|validation|before|after/i);
});
test("hono-middleware-order accepts middleware before routes and skips docs", () => {
  assert.equal(check('app.use("/api/*", authMiddleware);\napp.use("/api/*", zodValidator(QuerySchema));\napp.get("/api/users", (c) => c.json({}));\n').pass, true);
  assert.match(check('app.get("/api/users", handler);\napp.use("/api/*", authMiddleware);\n', "README.md").note, /skip/i);
});
