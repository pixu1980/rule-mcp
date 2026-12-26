/** Red suite for react-guardrail-ids-real: every rule id named in the body is exported. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-react")?.guardrails ?? []).find((entry) => entry.id === "react-guardrail-ids-real");
assert.ok(rule, "rule not found: react-guardrail-ids-real");

const ruleIds = ["react-hooks-rules", "react-no-classname", "barrel-file-tree", "data-part-naming"];
const check = (code, extra = {}) => rule.check(code, { fileName: "skills/rule-frontend-react/SKILL.md", ruleIds, ...extra });

test("react-guardrail-ids-real rejects a near-miss rule id", () => {
  const report = check("Key rules: **barrel-file**, **data-part**.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /barrel-file|data-part/);
});

test("react-guardrail-ids-real accepts real ids, skips without list and outside the leaf", () => {
  assert.equal(check("Key rules: **barrel-file-tree**, **data-part-naming**.\n").pass, true);
  assert.match(rule.check("**barrel-file**", { fileName: "skills/rule-frontend-react/SKILL.md" }).note, /rule list/i);
  assert.match(check("**barrel-file**", { fileName: "skills/rule-frontend-svelte/SKILL.md" }).note, /React leaf/i);
});
