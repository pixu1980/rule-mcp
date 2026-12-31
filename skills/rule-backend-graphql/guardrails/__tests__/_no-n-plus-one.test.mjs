/** Red suite for graphql-no-n-plus-one: resolvers batch instead of querying per parent. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "graphql-no-n-plus-one");
assert.ok(rule, "rule not found: graphql-no-n-plus-one");
const check = (code, fileName = "src/resolvers/orders.ts") => rule.check(code, { fileName });
test("graphql-no-n-plus-one rejects a per-parent query in a map with no batching", () => {
  const report = check(
    "Query: {\n  orders: async (_, args, ctx) => {\n    const orders = await ctx.db.order.findMany();\n    return Promise.all(orders.map((order) => ctx.db.user.findUnique({ where: { id: order.userId } })));\n  },\n};\n",
  );
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /N\+1|batch|DataLoader|resolver/i);
});
test("graphql-no-n-plus-one accepts DataLoader batching and skips docs", () => {
  assert.equal(check("Query: { orders: async (_, args, ctx) => Promise.all((await ctx.services.orders.list()).map((o) => ctx.loaders.user.load(o.userId))) };\n").pass, true);
  assert.match(check("orders.map((order) => ctx.db.user.findUnique({ where: { id: order.userId } }));\n", "README.md").note, /skip/i);
});
