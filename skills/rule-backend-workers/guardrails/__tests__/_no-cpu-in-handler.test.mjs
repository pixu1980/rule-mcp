/** Red suite for node-workers-no-cpu-in-handler: no synchronous CPU work in handlers. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-workers")?.guardrails ?? []).find((entry) => entry.id === "node-workers-no-cpu-in-handler");
assert.ok(rule, "rule not found: node-workers-no-cpu-in-handler");
const check = (code, fileName = "src/routes/hash.ts") => rule.check(code, { fileName });
test("node-workers-no-cpu-in-handler rejects sync CPU work in a request handler", () => {
  const report = check('app.post("/hash", (req, res) => {\n  const hash = crypto.pbkdf2Sync(req.body.password, salt, 100000, 64, "sha512");\n  res.json({ hash });\n});\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /CPU|worker|handler|sync|block/i);
});
test("node-workers-no-cpu-in-handler accepts worker offload and skips docs", () => {
  assert.equal(check('app.post("/hash", async (req, res) => res.json({ hash: await workerPool.run(req.body) }));\n').pass, true);
  assert.match(check('app.post("/hash", () => pbkdf2Sync("a", "b", 1, 1, "sha512"));\n', "README.md").note, /skip/i);
});
