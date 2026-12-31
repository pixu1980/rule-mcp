/** Red suite for worker-transferable: posting a transferable passes a transfer list. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "worker-transferable");
assert.ok(rule, "rule not found: worker-transferable");

const check = (code, fileName = "src/workers/_task.js") => rule.check(code, { fileName });

test("worker-transferable rejects postMessage of a transferable with no transfer list", () => {
  for (const code of ["worker.postMessage(result.buffer);\n", "self.postMessage(imageBitmap);\n", "port.postMessage(offscreenCanvas);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /transfer/i);
  }
});

test("worker-transferable accepts a transfer list and skips non-JS files", () => {
  assert.equal(check("worker.postMessage(result.buffer, [result.buffer]);\n").pass, true);
  assert.equal(check("worker.postMessage({ ok: true });\n").pass, true);
  assert.match(check("worker.postMessage(result.buffer);\n", "README.md").note, /skip/i);
});
