/** Red suite for hono-secure-headers (backlog): secureHeaders middleware is registered. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-hono")?.guardrails ?? []).find((entry) => entry.id === "hono-secure-headers");
assert.ok(rule, "rule not found: hono-secure-headers");
const check = (code, fileName = "src/index.ts") => rule.check(code, { fileName });
test("hono-secure-headers rejects a Hono app with no secureHeaders middleware", () => {
  const report = check('const app = new Hono();\napp.use(cors({ origin: ALLOWED_ORIGINS }));\napp.get("/api/users", handler);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /secure.?headers|helmet|header|middleware/i);
});
test("hono-secure-headers accepts secureHeaders middleware and skips docs", () => {
  assert.equal(check('import { secureHeaders } from "hono/secure-headers";\nconst app = new Hono();\napp.use(secureHeaders());\n').pass, true);
  assert.match(check('const app = new Hono();\napp.get("/api/users", handler);\n', "README.md").note, /skip/i);
});
