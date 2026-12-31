/** Red suite for worker-pool-per-request (backlog): reuse a pool, never create per request. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-workers")?.guardrails ?? []).find((entry) => entry.id === "worker-pool-per-request");
assert.ok(rule, "rule not found: worker-pool-per-request");
const check = (code, fileName = "src/routes/hash.ts") => rule.check(code, { fileName });
test("worker-pool-per-request rejects constructing a worker per request", () => {
  const report = check('app.post("/render", (req, res) => {\n  const worker = new Worker("./worker.js");\n  worker.postMessage(req.body);\n});\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /worker|pool|request|per-request/i);
});
test("worker-pool-per-request accepts a reused pool and skips docs", () => {
  assert.equal(check('app.post("/render", async (req, res) => res.json(await pool.run(req.body)));\n').pass, true);
  assert.match(check('app.post("/render", () => new Worker("./worker.js"));\n', "README.md").note, /skip/i);
});
