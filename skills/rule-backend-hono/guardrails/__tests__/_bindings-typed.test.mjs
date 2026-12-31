/** Red suite for hono-bindings-typed: bindings are typed, never read as any. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-hono")?.guardrails ?? []).find((entry) => entry.id === "hono-bindings-typed");
assert.ok(rule, "rule not found: hono-bindings-typed");
const check = (code, fileName = "src/index.ts") => rule.check(code, { fileName });
test("hono-bindings-typed rejects c.env read as any and untyped bindings", () => {
  for (const code of [
    'const app = new Hono();\napp.get("/api/me", (c) => { const db = c.env.DB as any; return c.json(db); });\n',
    "type Env = { Bindings: { DB: any } };\nconst app = new Hono<{ Bindings: Env }>();\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /binding|env|any|type/i);
  }
});
test("hono-bindings-typed accepts typed bindings and skips docs", () => {
  assert.equal(check('type Env = { Bindings: { DB: D1Database } };\nconst app = new Hono<{ Bindings: Env }>();\napp.get("/api/me", (c) => c.json(c.env.DB));\n').pass, true);
  assert.match(check("const db = c.env.DB as any;\n", "README.md").note, /skip/i);
});
