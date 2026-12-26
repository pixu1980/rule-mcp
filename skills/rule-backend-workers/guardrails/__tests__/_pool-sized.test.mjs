/** Red suite for node-workers-pool-sized: a worker pool carries a size limit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-workers")?.guardrails ?? []).find((entry) => entry.id === "node-workers-pool-sized");
assert.ok(rule, "rule not found: node-workers-pool-sized");
const check = (code, fileName = "src/worker/pool.ts") => rule.check(code, { fileName });
test("node-workers-pool-sized rejects a Piscina pool with no maxThreads", () => {
  const report = check('const pool = new Piscina({ filename: "./worker.js" });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /pool|size|limit|maxThreads|worker/i);
});
test("node-workers-pool-sized accepts a bounded pool and skips docs", () => {
  assert.equal(check('const pool = new Piscina({ filename: "./worker.js", maxThreads: 4 });\n').pass, true);
  assert.match(check('const pool = new Piscina({ filename: "./worker.js" });\n', "README.md").note, /skip/i);
});
