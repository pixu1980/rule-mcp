/** Red suite for security-authz-per-route: the route authenticates but never authorizes. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "security-authz-per-route");
assert.ok(rule, "rule not found: security-authz-per-route");
const check = (code, fileName = "src/routes/admin.ts") => rule.check(code, { fileName });
test("security-authz-per-route rejects the violating sample", () => {
  const report = check('app.get("/admin/users", requireAuth, (req, res) => res.json({ users: [] }));\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /authz|authoriz|role|permission/i);
});
test("security-authz-per-route accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('app.get("/admin/users", requireAuth, requireRole("admin"), (req, res) => res.json({ users: [] }));\n').pass, true);
  assert.match(check('app.get("/admin/users", requireAuth, (req, res) => res.json({ users: [] }));\n', "README.md").note, /skip/i);
});
