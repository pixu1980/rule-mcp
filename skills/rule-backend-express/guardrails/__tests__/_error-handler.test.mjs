/** Red suite for express-error-handler (retained backlog): a four-argument error handler exists. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-express")?.guardrails ?? []).find((entry) => entry.id === "express-error-handler");
assert.ok(rule, "rule not found: express-error-handler");
const check = (code, fileName = "src/app.ts") => rule.check(code, { fileName });
test("express-error-handler rejects an app with routes and no four-argument error handler", () => {
  const report = check('const app = express();\napp.get("/users", handler);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /error handler|error|middleware|four|handler/i);
});
test("express-error-handler accepts a registered error handler and skips docs", () => {
  assert.equal(check('const app = express();\napp.get("/users", handler);\napp.use((err, req, res, next) => res.status(500).end());\n').pass, true);
  assert.match(check('app.get("/users", handler);\n', "README.md").note, /skip/i);
});
