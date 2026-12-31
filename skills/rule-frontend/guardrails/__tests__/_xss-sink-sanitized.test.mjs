/** Red suite for xss-sink-sanitized: HTML sinks are sanitized. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "xss-sink-sanitized");
assert.ok(rule, "rule not found: xss-sink-sanitized");
const FILE_LIST = undefined;
const BAD = "element.innerHTML = userHtml;\n";
const GOOD = "element.innerHTML = DOMPurify.sanitize(userHtml);\n";
const check = (code, fileName = "src/components/Profile.tsx", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("xss-sink-sanitized rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /sanitize|xss|sink/i);
});
test("xss-sink-sanitized accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
