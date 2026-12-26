/** Red suite for vue-no-duplicate-core-rules: shared core rules become a pointer. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-vue")?.guardrails ?? []).find((entry) => entry.id === "vue-no-duplicate-core-rules");
assert.ok(rule, "rule not found: vue-no-duplicate-core-rules");

const check = (code, fileName = "skills/rule-frontend-vue/SKILL.md") => rule.check(code, { fileName });

test("vue-no-duplicate-core-rules rejects restated core rules", () => {
  const code = "1. **Zero CSS classes** - only element selectors.\n2. **Zero inline styles** - external CSS files.\n3. **No scoped `<style>` blocks** - external CSS.\n";
  const report = check(code);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /core rules|styleguide/i);
});

test("vue-no-duplicate-core-rules accepts a pointer and skips non-docs", () => {
  assert.equal(check("The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html.\n").pass, true);
  assert.match(check("1. **Zero CSS classes**\n", "src/components/TodoItem.vue").note, /skip/i);
});
