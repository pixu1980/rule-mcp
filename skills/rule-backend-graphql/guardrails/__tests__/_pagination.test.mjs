/** Red suite for gql-pagination (backlog): list fields paginate. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "gql-pagination");
assert.ok(rule, "rule not found: gql-pagination");
const check = (code, fileName = "src/schema.graphql") => rule.check(code, { fileName });
test("gql-pagination rejects unpaginated SDL list fields", () => {
  const report = check("type Query {\n  orders: [Order!]!\n}\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /pagination|connection|limit|page/i);
});
test("gql-pagination accepts a paginated connection and skips docs", () => {
  assert.equal(check("type Query {\n  orders(first: Int = 20, after: String): OrderConnection!\n}\n").pass, true);
  assert.match(check("type Query {\n  orders: [Order!]!\n}\n", "README.md").note, /skip/i);
});
