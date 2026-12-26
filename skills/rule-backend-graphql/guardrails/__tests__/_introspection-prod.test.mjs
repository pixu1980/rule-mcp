/** Red suite for gql-introspection-prod (backlog): introspection off in production. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "gql-introspection-prod");
assert.ok(rule, "rule not found: gql-introspection-prod");
const check = (code, fileName = "src/server.ts") => rule.check(code, { fileName });
test("gql-introspection-prod rejects introspection enabled in server config", () => {
  const report = check("const server = new ApolloServer({ typeDefs, resolvers, introspection: true });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /introspection|production/i);
});
test("gql-introspection-prod accepts production-gated introspection and skips docs", () => {
  assert.equal(check('const server = new ApolloServer({ typeDefs, resolvers, introspection: process.env.NODE_ENV !== "production" });\n').pass, true);
  assert.match(check("const server = new ApolloServer({ introspection: true });\n", "README.md").note, /skip/i);
});
