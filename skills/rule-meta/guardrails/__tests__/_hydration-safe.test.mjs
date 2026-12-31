/** Red suite for hydration-safe: Browser globals are guarded for hydration. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "hydration-safe");
assert.ok(rule, "rule not found: hydration-safe");
const FILE_LIST = undefined;
const BAD = "export function Clock() {\n  return <div>{window.innerWidth}</div>;\n}\n";
const GOOD = 'export function Clock() {\n  const width = typeof window === "undefined" ? 0 : window.innerWidth;\n  return <div>{width}</div>;\n}\n';
const check = (code, fileName = "src/components/Clock.tsx", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("hydration-safe rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /hydration|window|browser|guard/i);
});
test("hydration-safe accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
