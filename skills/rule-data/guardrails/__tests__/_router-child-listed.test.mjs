/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
const FILE_LIST = [
  "skills/rule-data/SKILL.md",
  "skills/rule-data-sql/SKILL.md",
  "skills/rule-data-postgresql/SKILL.md",
  "skills/rule-data-mysql/SKILL.md",
  "skills/rule-data-mongodb/SKILL.md",
  "skills/rule-data-sqlite/SKILL.md",
  "skills/rule-data-duckdb/SKILL.md",
  "skills/rule-data-indexed-db/SKILL.md",
  "skills/rule-data-validation/SKILL.md",
];
const BAD = "## Available Skills\n\n| Skill | Database |\n| --- | --- |\n| [sql](../rule-data-sql/SKILL.md) | SQL |\n";
const GOOD =
  "## Available Skills\n\n| Skill | Database |\n| --- | --- |\n| [sql](../rule-data-sql/SKILL.md) | SQL |\n| [postgres](../rule-data-postgresql/SKILL.md) | PostgreSQL |\n| [mysql](../rule-data-mysql/SKILL.md) | MySQL |\n| [mongo](../rule-data-mongodb/SKILL.md) | MongoDB |\n| [sqlite](../rule-data-sqlite/SKILL.md) | SQLite |\n| [duckdb](../rule-data-duckdb/SKILL.md) | DuckDB |\n| [indexed-db](../rule-data-indexed-db/SKILL.md) | IndexedDB |\n| [validation](../rule-data-validation/SKILL.md) | Validation |\n";
const check = (code, fileName = "skills/rule-data/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
