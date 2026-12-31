/** Red suite for workers-no-duplicate-budget-numbers: budget numbers point at rule-platform-web. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "workers-no-duplicate-budget-numbers");
assert.ok(rule, "rule not found: workers-no-duplicate-budget-numbers");

const check = (code, fileName = "skills/rule-frontend-workers/SKILL.md") => rule.check(code, { fileName });

test("workers-no-duplicate-budget-numbers rejects restated INP, LoAF or LCP budget numbers", () => {
  for (const code of ["The INP budget is 200 ms for this skill.\n", "Target LoAF blockingDuration under 50 ms.\n", "LCP threshold must stay below 2.5 s.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /rule-platform-web|budget/i);
  }
});

test("workers-no-duplicate-budget-numbers accepts owner pointers and skips non-docs", () => {
  assert.equal(check("INP, LoAF and LCP budgets are owned by rule-platform-web.\n").pass, true);
  assert.match(check("INP budget is 200 ms.\n", "src/workers.js").note, /skip/i);
});
