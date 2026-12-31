/** Red suite for platform-budget-single-source: performance numbers live in one budget table. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-web")?.guardrails ?? []).find((entry) => entry.id === "platform-budget-single-source");
assert.ok(rule, "rule not found: platform-budget-single-source");

const WEB = "skills/rule-platform-web/SKILL.md";
const check = (code) => rule.check(code, { fileName: WEB });
const table = "| Metric | Budget | Tool |\n| --- | --- | --- |\n| LCP | 2.5s | Lighthouse |\n| CLS | 0.1 | Lighthouse |\n";

test("platform-budget-single-source passes the budget table and pointer prose", () => {
  assert.equal(check(table).pass, true);
  assert.equal(check("The performance budget table below is the single source.\n").pass, true);
});

test("platform-budget-single-source rejects budget numbers restated outside the table", () => {
  const result = check("Keep LCP under 2.5 seconds and CLS under 0.1.\n");

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /budget|LCP|CLS|performance|single source/iu);
  assert.match(result.suggestion, /single table|budget table|one table|single source/iu);
});
