/** Red suite for graphql-query-complexity-limit: the schema has a query cost cap. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "graphql-query-complexity-limit");
assert.ok(rule, "rule not found: graphql-query-complexity-limit");
const check = (code, fileName = "src/server.ts") => rule.check(code, { fileName });
test("graphql-query-complexity-limit rejects a server with no depth or complexity cap", () => {
  const report = check("const server = new ApolloServer({ typeDefs, resolvers });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /complexity|depth|limit/i);
});
test("graphql-query-complexity-limit accepts a configured cap and skips docs", () => {
  assert.equal(check("const server = new ApolloServer({ typeDefs, resolvers, validationRules: [depthLimit(10), costLimit({ maxCost: 1000 })] });\n").pass, true);
  assert.match(check("const server = new ApolloServer({ typeDefs, resolvers });\n", "README.md").note, /skip/i);
});
