/** Red suite for node-workers-transfer-detached: transferred buffers are never read after. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-workers")?.guardrails ?? []).find((entry) => entry.id === "node-workers-transfer-detached");
assert.ok(rule, "rule not found: node-workers-transfer-detached");
const check = (code, fileName = "src/worker/transfer.ts") => rule.check(code, { fileName });
test("node-workers-transfer-detached rejects reading a buffer after transfer", () => {
  const report = check("const bytes = new TextEncoder().encode(text);\nworker.postMessage(bytes, [bytes.buffer]);\nconsole.log(bytes.length);\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /transfer|detached|buffer|read|postMessage/i);
});
test("node-workers-transfer-detached accepts no read after transfer and skips docs", () => {
  assert.equal(check('const bytes = new TextEncoder().encode(text);\nworker.postMessage(bytes, [bytes.buffer]);\nconsole.log("sent");\n').pass, true);
  assert.match(check("const bytes = new TextEncoder().encode(text);\nworker.postMessage(bytes, [bytes.buffer]);\nconsole.log(bytes.length);\n", "README.md").note, /skip/i);
});
