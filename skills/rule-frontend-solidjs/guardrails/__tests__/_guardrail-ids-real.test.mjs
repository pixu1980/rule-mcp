/** Red suite for solidjs-guardrail-ids-real: every rule id named in the body is exported. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-solidjs")?.guardrails ?? []).find((entry) => entry.id === "solidjs-guardrail-ids-real");
assert.ok(rule, "rule not found: solidjs-guardrail-ids-real");

const ruleIds = ["no-css-classes", "barrel-file-tree", "data-part-naming"];
const check = (code, extra = {}) => rule.check(code, { fileName: "skills/rule-frontend-solidjs/SKILL.md", ruleIds, ...extra });

test("solidjs-guardrail-ids-real rejects a near-miss rule id", () => {
  const report = check("Key rules: **barrel-file**, **data-part**.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /barrel-file|data-part/);
});

test("solidjs-guardrail-ids-real accepts real ids, skips without list and outside the leaf", () => {
  assert.equal(check("Key rules: **barrel-file-tree**, **data-part-naming**.\n").pass, true);
  assert.match(rule.check("**barrel-file**", { fileName: "skills/rule-frontend-solidjs/SKILL.md" }).note, /rule list/i);
  assert.match(check("**barrel-file**", { fileName: "skills/rule-frontend-react/SKILL.md" }).note, /SolidJS leaf/i);
});
