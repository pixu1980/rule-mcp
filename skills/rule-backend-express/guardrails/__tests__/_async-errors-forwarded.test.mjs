/** Red suite for express-async-errors-forwarded: async handlers forward rejections. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-express")?.guardrails ?? []).find((entry) => entry.id === "express-async-errors-forwarded");
assert.ok(rule, "rule not found: express-async-errors-forwarded");
const check = (code, fileName = "src/app.ts") => rule.check(code, { fileName });
test("express-async-errors-forwarded rejects unwrapped async route handlers", () => {
  const report = check('app.get("/users", async (req, res) => {\n  const users = await db.findUsers();\n  res.json(users);\n});\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /async|handler|forward|wrapper/i);
});
test("express-async-errors-forwarded accepts a wrapper and skips docs", () => {
  assert.equal(check('app.get("/users", asyncHandler(async (req, res) => res.json(await db.findUsers())));\n').pass, true);
  assert.match(check('app.get("/users", async (req, res) => res.json({}));\n', "README.md").note, /skip/i);
});
