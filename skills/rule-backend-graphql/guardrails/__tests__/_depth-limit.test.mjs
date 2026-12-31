/** Red suite for gql-depth-limit (backlog): server configures a depth limit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "gql-depth-limit");
assert.ok(rule, "rule not found: gql-depth-limit");
const check = (code, fileName = "src/server.ts") => rule.check(code, { fileName });
test("gql-depth-limit rejects a server with a cost cap but no depth limit", () => {
  const report = check("const server = new ApolloServer({ typeDefs, resolvers, validationRules: [costLimit({ maxCost: 1000 })] });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /depth|limit/i);
});
test("gql-depth-limit accepts a depth limit and skips docs", () => {
  assert.equal(check("const server = new ApolloServer({ typeDefs, resolvers, validationRules: [depthLimit(10)] });\n").pass, true);
  assert.match(check("const server = new ApolloServer({ typeDefs, resolvers });\n", "README.md").note, /skip/i);
});
