/** Red suite for mysql-utf8mb4: tables declare utf8mb4, never utf8/utf8mb3. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mysql")?.guardrails ?? []).find((entry) => entry.id === "mysql-utf8mb4");
assert.ok(rule, "rule not found: mysql-utf8mb4");
const check = (code, fileName = "migrations/001_users.sql") => rule.check(code, { fileName });
test("mysql-utf8mb4 rejects utf8, utf8mb3 and charset-less CREATE TABLE", () => {
  for (const code of [
    "CREATE TABLE users (name VARCHAR(255)) DEFAULT CHARSET=utf8;\n",
    "CREATE TABLE users (name VARCHAR(255) CHARACTER SET utf8mb3);\n",
    "CREATE TABLE users (id BIGINT PRIMARY KEY);\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /utf8mb4|charset|character/i);
  }
});
test("mysql-utf8mb4 accepts utf8mb4 and skips docs", () => {
  assert.equal(check("CREATE TABLE users (name VARCHAR(255)) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n").pass, true);
  assert.match(check("CREATE TABLE users (id BIGINT PRIMARY KEY);\n", "README.md").note, /skip/i);
});
