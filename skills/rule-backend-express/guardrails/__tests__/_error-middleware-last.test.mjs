/** Red suite for express-error-middleware-last: four-argument handler registered last. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-express")?.guardrails ?? []).find((entry) => entry.id === "express-error-middleware-last");
assert.ok(rule, "rule not found: express-error-middleware-last");
const check = (code, fileName = "src/app.ts") => rule.check(code, { fileName });
test("express-error-middleware-last rejects a three-argument or early error handler", () => {
  for (const code of [
    'app.use((err, req, res) => { res.status(500).end(); });\napp.get("/users", handler);\n',
    'app.use((err, req, res, next) => { res.status(500).end(); });\napp.get("/users", handler);\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /error handler|four|last|middleware/i);
  }
});
test("express-error-middleware-last accepts a last four-argument handler and skips docs", () => {
  assert.equal(check('app.get("/users", handler);\napp.use((err, req, res, next) => { res.status(500).end(); });\n').pass, true);
  assert.match(check("app.use((err, req, res) => {});\n", "README.md").note, /skip/i);
});
