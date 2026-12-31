/** Red suite for vue-owner-named: delegating sections name an owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-vue")?.guardrails ?? []).find((entry) => entry.id === "vue-owner-named");
assert.ok(rule, "rule not found: vue-owner-named");

const check = (code, fileName = "skills/rule-frontend-vue/SKILL.md") => rule.check(code, { fileName });

test("vue-owner-named rejects a delegating section naming no owner", () => {
  for (const code of ["## See also\n\n- [Vue docs](https://vuejs.org)\n", "## Related\n\nExternal links only.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner/i);
  }
});

test("vue-owner-named accepts named owners and skips non-docs and other leaves", () => {
  assert.equal(check("## See also\n\n- [rule-styleguide-css](../rule-styleguide-css/SKILL.md)\n").pass, true);
  assert.match(check("## See also\n\n- [docs](https://vuejs.org)\n", "src/components/TodoItem.vue").note, /skip/i);
  assert.match(check("## See also\n\n- [docs](https://vuejs.org)\n", "skills/rule-frontend-react/SKILL.md").note, /Vue leaf/i);
});
