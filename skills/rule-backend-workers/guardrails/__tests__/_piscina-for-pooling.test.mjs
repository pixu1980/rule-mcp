/** Red suite for node-workers-piscina-for-pooling: use piscina for worker pools. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-workers")?.guardrails ?? []).find((entry) => entry.id === "node-workers-piscina-for-pooling");
assert.ok(rule, "rule not found: node-workers-piscina-for-pooling");
const check = (code, fileName = "src/worker/pool.ts") => rule.check(code, { fileName });
test("node-workers-piscina-for-pooling rejects a hand-rolled pool", () => {
  const report = check('const workers = [];\nfunction runTask(data) {\n  const worker = new Worker("./worker.js");\n  workers.push(worker);\n  return worker;\n}\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /piscina|pool|worker/i);
});
test("node-workers-piscina-for-pooling accepts piscina and skips docs", () => {
  assert.equal(check('import { Piscina } from "piscina";\nconst pool = new Piscina({ filename: "./worker.js", maxThreads: 4 });\n').pass, true);
  assert.match(check('const worker = new Worker("./worker.js");\n', "README.md").note, /skip/i);
});
