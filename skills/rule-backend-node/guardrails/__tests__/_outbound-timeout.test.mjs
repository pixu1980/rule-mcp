/** Red suite for outbound-timeout (backlog): outbound calls carry a timeout. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "outbound-timeout");
assert.ok(rule, "rule not found: outbound-timeout");
const check = (code, fileName = "src/jobs/fanout.ts") => rule.check(code, { fileName });
test("outbound-timeout rejects fetch with no timeout or abort signal", () => {
  const report = check('const response = await fetch("https://api.example/data");\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /timeout|outbound|fetch|abort/i);
});
test("outbound-timeout accepts an abort timeout signal and skips docs", () => {
  assert.equal(check('const response = await fetch("https://api.example/data", { signal: AbortSignal.timeout(2000) });\n').pass, true);
  assert.match(check('await fetch("https://api.example/data");\n', "README.md").note, /skip/i);
});
