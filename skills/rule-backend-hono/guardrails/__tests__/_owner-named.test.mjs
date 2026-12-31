/** Red suite for hono-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-hono")?.guardrails ?? []).find((entry) => entry.id === "hono-owner-named");
assert.ok(rule, "rule not found: hono-owner-named");
const check = (code, fileName = "skills/rule-backend-hono/SKILL.md") => rule.check(code, { fileName });
test("hono-owner-named rejects rate limiting, headers, validation and pooling sections without an owner", () => {
  for (const code of ["## Hono Request Validation\n\n- Validate with zod and @hono/zod-openapi\n", "## Rate Limiting and Headers\n\n- Add rate limits and secure headers\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("hono-owner-named accepts named owners and skips other docs", () => {
  assert.equal(
    check("## Hono Request Validation\n\nSchemas are owned by rule-data-validation; headers stay with rule-backend-security; rate limiting is named at the edge owner.\n").pass,
    true,
  );
  assert.match(check("## Hono Request Validation\n\nNo owner.\n", "README.md").note, /skip/i);
});
