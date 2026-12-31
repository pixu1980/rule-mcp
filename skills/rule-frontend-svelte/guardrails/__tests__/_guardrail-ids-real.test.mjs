/** Red suite for svelte-guardrail-ids-real: every rule id named in the body is exported. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-svelte")?.guardrails ?? []).find((entry) => entry.id === "svelte-guardrail-ids-real");
assert.ok(rule, "rule not found: svelte-guardrail-ids-real");

const ruleIds = ["no-css-classes", "barrel-file-tree", "data-part-naming"];
const check = (code, extra = {}) => rule.check(code, { fileName: "skills/rule-frontend-svelte/SKILL.md", ruleIds, ...extra });

test("svelte-guardrail-ids-real rejects an invented guardrail-* id", () => {
  const report = check("- [ ] **guardrail-no-css-classes**: CSS uses element selectors.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /guardrail-no-css-classes/);
});

test("svelte-guardrail-ids-real accepts real ids, skips without list and outside the leaf", () => {
  assert.equal(check("- [ ] **no-css-classes**: CSS uses element selectors.\n").pass, true);
  assert.match(rule.check("**guardrail-x**", { fileName: "skills/rule-frontend-svelte/SKILL.md" }).note, /rule list/i);
  assert.match(check("**guardrail-x**", { fileName: "skills/rule-frontend-react/SKILL.md" }).note, /Svelte leaf/i);
});
