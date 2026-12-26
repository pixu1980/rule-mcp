/** Red suite for worker-no-dom: worker code does not touch document or window. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "worker-no-dom");
assert.ok(rule, "rule not found: worker-no-dom");

const check = (code, fileName = "src/workers/_task.js") => rule.check(code, { fileName });

test("worker-no-dom rejects document, window and DOM globals in worker code", () => {
  for (const code of [
    "export function run() { return document.querySelector('main'); }\n",
    "window.addEventListener('message', () => {});\n",
    "export function run() { return localStorage.getItem('x'); }\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /DOM|document|window/i);
  }
});

test("worker-no-dom accepts self and pure task code and skips non-workers", () => {
  assert.equal(check("self.onmessage = (event) => self.postMessage(event.data);\n").pass, true);
  assert.equal(check("export function run(input) { return input.map((value) => value * 2); }\n").pass, true);
  assert.equal(check('/** One pool per document. */\nexport const owner = "window";\n').pass, true);
  assert.match(check("document.querySelector('main');\n", "src/components/App.jsx").note, /skip/i);
});
