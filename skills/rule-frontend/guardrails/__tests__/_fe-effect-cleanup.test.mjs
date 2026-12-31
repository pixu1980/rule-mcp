/** Red suite for fe-effect-cleanup: Effects return cleanup. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "fe-effect-cleanup");
assert.ok(rule, "rule not found: fe-effect-cleanup");
const FILE_LIST = undefined;
const BAD = "useEffect(() => {\n  const id = setInterval(poll, 1000);\n});\n";
const GOOD = "useEffect(() => {\n  const id = setInterval(poll, 1000);\n  return () => clearInterval(id);\n}, []);\n";
const check = (code, fileName = "src/components/Profile.tsx", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("fe-effect-cleanup rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /cleanup|effect|return/i);
});
test("fe-effect-cleanup accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
