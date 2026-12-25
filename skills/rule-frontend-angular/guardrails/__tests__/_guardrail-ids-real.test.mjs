/** Red suite for angular-guardrail-ids-real: every rule id named in the body is exported. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-angular")?.guardrails ?? []).find((entry) => entry.id === "angular-guardrail-ids-real");
assert.ok(rule, "rule not found: angular-guardrail-ids-real");

const body = (id) => `- [ ] **${id}**: a checklist line.\n`;
const check = (code, ruleIds = ["angular-no-ngclass"]) => rule.check(code, { fileName: "skills/rule-frontend-angular/SKILL.md", ruleIds });

test("angular-guardrail-ids-real rejects an invented rule id", () => {
  const report = check(body("guardrail-no-css-classes"));
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /guardrail-no-css-classes/i);
});

test("angular-guardrail-ids-real accepts exported ids and skips without a rule list", () => {
  assert.equal(check(body("angular-no-ngclass")).pass, true);
  assert.match(rule.check(body("guardrail-no-css-classes"), { fileName: "skills/rule-frontend-angular/SKILL.md" }).note, /rule list/i);
  assert.match(rule.check(body("guardrail-no-css-classes"), { fileName: "skills/rule-frontend-svelte/SKILL.md", ruleIds: ["angular-no-ngclass"] }).note, /Angular leaf/i);
});
