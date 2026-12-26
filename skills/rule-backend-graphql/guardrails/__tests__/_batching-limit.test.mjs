/** Red suite for gql-batching-limit (backlog): DataLoader batches are capped. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "gql-batching-limit");
assert.ok(rule, "rule not found: gql-batching-limit");
const check = (code, fileName = "src/loaders/user.ts") => rule.check(code, { fileName });
test("gql-batching-limit rejects a DataLoader with no maxBatchSize cap", () => {
  const report = check("const userLoader = new DataLoader(async (ids) => db.user.findManyByIds(ids));\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /batch|limit|DataLoader/i);
});
test("gql-batching-limit accepts maxBatchSize and skips docs", () => {
  assert.equal(check("const userLoader = new DataLoader(async (ids) => db.user.findManyByIds(ids), { maxBatchSize: 100 });\n").pass, true);
  assert.match(check("const userLoader = new DataLoader(async (ids) => db.user.findManyByIds(ids));\n", "README.md").note, /skip/i);
});
