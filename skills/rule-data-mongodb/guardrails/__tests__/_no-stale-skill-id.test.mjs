/** Red suite for mongodb-no-stale-skill-id: skill ids resolve to directories. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongodb-no-stale-skill-id");
assert.ok(rule, "rule not found: mongodb-no-stale-skill-id");
const fileName = "skills/rule-data-mongodb/SKILL.md";
const check = (code, fileList = [fileName, "skills/rule-data-duckdb/SKILL.md"]) => rule.check(code, { fileName, fileList });
test("mongodb-no-stale-skill-id rejects an unknown id", () => {
  const report = check("Use rule-data-missing for MongoDB migration.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-data-missing/);
});
test("mongodb-no-stale-skill-id accepts existing ids, is catalog-wide and skips without list", () => {
  assert.equal(check("Use rule-data-duckdb and rule-mcp.\n").pass, true);
  assert.match(rule.check("rule-data-missing", { fileName }).note, /file list/i);
  assert.match(
    rule.check("Use rule-data-missing.\n", { fileName: "skills/rule-data-duckdb/SKILL.md", fileList: ["skills/rule-data-duckdb/SKILL.md"] }).detail.join(" "),
    /rule-data-missing/,
  );
});
