/** Red suite for meta-server-data-leak: Server data is filtered before serializing. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "meta-server-data-leak");
assert.ok(rule, "rule not found: meta-server-data-leak");
const FILE_LIST = undefined;
const BAD = "export async function getServerSideProps() {\n  const user = await db.user.findFirst();\n  return { props: { user } };\n}\n";
const GOOD = "export async function getServerSideProps() {\n  const user = await db.user.findFirst();\n  return { props: { user: { id: user.id, name: user.name } } };\n}\n";
const check = (code, fileName = "src/pages/profile.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("meta-server-data-leak rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /server data|serializ|client|leak/i);
});
test("meta-server-data-leak accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
