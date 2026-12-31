/** Red suite for ce-valid: Custom elements define valid names. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "ce-valid");
assert.ok(rule, "rule not found: ce-valid");
const FILE_LIST = undefined;
const BAD = 'customElements.define("mywidget", MyWidget);\n';
const GOOD = 'customElements.define("my-widget", MyWidget);\n';
const check = (code, fileName = "src/components/my-widget.js", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("ce-valid rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /custom element|valid|define/i);
});
test("ce-valid accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
