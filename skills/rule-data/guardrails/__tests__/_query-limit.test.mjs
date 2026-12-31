/** Red suite for query-limit: Queries returning rows carry a limit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data")?.guardrails ?? []).find((entry) => entry.id === "query-limit");
assert.ok(rule, "rule not found: query-limit");
const FILE_LIST = undefined;
const BAD = "const rows = await prisma.user.findMany({ where: { active: true } });\n";
const GOOD = "const rows = await prisma.user.findMany({ where: { active: true }, take: 50 });\n";
const check = (code, fileName = "src/repo/users.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("query-limit rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /limit|bounded|unbounded/i);
});
test("query-limit accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
