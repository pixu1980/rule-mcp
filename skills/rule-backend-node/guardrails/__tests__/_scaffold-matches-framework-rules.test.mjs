/** Red suite for node-scaffold-matches-framework-rules: generated app follows Express rules. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "node-scaffold-matches-framework-rules");
assert.ok(rule, "rule not found: node-scaffold-matches-framework-rules");
const check = (code, fileName = "src/index.ts") => rule.check(code, { fileName });
test("node-scaffold-matches-framework-rules rejects an Express bootstrap breaking express rules", () => {
  const report = check('import express from "express";\nconst app = express();\napp.get("/users", async (req, res) => res.json(await listUsers()));\napp.listen(3000);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /scaffold|express|framework|rule/i);
});
test("node-scaffold-matches-framework-rules accepts a conforming bootstrap and skips docs", () => {
  assert.equal(
    check(
      'import express from "express";\nconst app = express();\napp.get("/users", asyncHandler(async (req, res) => res.json(await listUsers())));\napp.use((err, req, res, next) => res.status(500).json({ error: "internal" }));\nconst server = app.listen(3000);\nprocess.on("SIGTERM", () => { server.close(() => process.exit(0)); });\n',
    ).pass,
    true,
  );
  assert.match(check('app.get("/users", async () => []);\n', "README.md").note, /skip/i);
});
