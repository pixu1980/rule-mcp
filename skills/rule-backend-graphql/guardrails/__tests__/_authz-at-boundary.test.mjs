/** Red suite for graphql-authz-at-boundary: authorization sits at the operation boundary. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-graphql")?.guardrails ?? []).find((entry) => entry.id === "graphql-authz-at-boundary");
assert.ok(rule, "rule not found: graphql-authz-at-boundary");
const check = (code, fileName = "src/resolvers/orders.ts") => rule.check(code, { fileName });
test("graphql-authz-at-boundary rejects role checks hidden inside field logic", () => {
  const report = check('Post: {\n  email: (post, args, ctx) => {\n    if (ctx.user.role !== "admin") throw new Error("Forbidden");\n    return post.email;\n  },\n};\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /authoriz|boundary|field/i);
});
test("graphql-authz-at-boundary accepts boundary wrapping and skips docs", () => {
  assert.equal(
    check(
      'const requireUser = (next) => (root, args, ctx, info) => {\n  if (!ctx.user) throw new Error("Unauthenticated");\n  return next(root, args, ctx, info);\n};\nconst resolvers = { Query: { orders: requireUser((root, args, ctx) => ctx.services.orders.list()) } };\n',
    ).pass,
    true,
  );
  assert.match(check('Post: { email: (post, args, ctx) => { if (ctx.user.role !== "admin") throw new Error("Forbidden"); return post.email; } };\n', "README.md").note, /skip/i);
});
