/** Red suite for workers-listed-in-dispatcher: the rule-mcp dispatcher lists the workers leaf. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "workers-listed-in-dispatcher");
assert.ok(rule, "rule not found: workers-listed-in-dispatcher");

const fileName = "skills/rule/SKILL.md";
const check = (code, extra = {}) => rule.check(code, { fileName, ...extra });

test("workers-listed-in-dispatcher rejects a dispatcher without the workers row", () => {
  const report = check("| [rule-frontend](../rule-frontend/SKILL.md) | Frontend |\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-frontend-workers/);
});

test("workers-listed-in-dispatcher accepts the row and skips non-dispatcher files", () => {
  assert.equal(check("| [rule-frontend-workers](../rule-frontend-workers/SKILL.md) | Workers |\n").pass, true);
  assert.match(rule.check("no row", { fileName: "skills/rule-frontend-workers/SKILL.md" }).note, /skip/i);
});
