/** Red suite for gql-authz-edges-nodes (backlog): nested edge/node resolvers guard authz. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "gql-authz-edges-nodes");
assert.ok(rule, "rule not found: gql-authz-edges-nodes");
const check = (code, fileName = "src/resolvers/orders.ts") => rule.check(code, { fileName });
test("gql-authz-edges-nodes rejects nested edge/node resolvers with no auth guard", () => {
  const report = check("Order: {\n  items: (order, args, ctx) => ctx.services.items.list(order.id),\n};\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /auth|authoriz|edge|node|nested/i);
});
test("gql-authz-edges-nodes accepts a guarded nested resolver and skips docs", () => {
  assert.equal(check("Order: {\n  items: requireOwner((order, args, ctx) => ctx.services.items.list(order.id)),\n};\n").pass, true);
  assert.match(check("Order: { items: (order, args, ctx) => ctx.services.items.list(order.id) };\n", "README.md").note, /skip/i);
});
