/** Red suite for meta-route-validation: Dynamic route params are validated. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "meta-route-validation");
assert.ok(rule, "rule not found: meta-route-validation");
const FILE_LIST = undefined;
const BAD = "export function loader({ params }) {\n  return db.user.findUnique({ where: { id: params.id } });\n}\n";
const GOOD = "export function loader({ params }) {\n  const id = uuidSchema.parse(params.id);\n  return db.user.findUnique({ where: { id } });\n}\n";
const check = (code, fileName = "src/routes/user.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("meta-route-validation rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /route|param|valid/i);
});
test("meta-route-validation accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
