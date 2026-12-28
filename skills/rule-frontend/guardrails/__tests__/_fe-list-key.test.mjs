/** Red suite for fe-list-key: Rendered lists carry stable keys. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "fe-list-key");
assert.ok(rule, "rule not found: fe-list-key");
const FILE_LIST = undefined;
const BAD = "const rows = items.map((item) => <li>{item.name}</li>);\n";
const GOOD = "const rows = items.map((item) => <li key={item.id}>{item.name}</li>);\n";
const check = (code, fileName = "src/components/List.tsx", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("fe-list-key rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /key|list/i);
});
test("fe-list-key accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
