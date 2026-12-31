/** Red suite for angular-no-duplicate-core-rules: shared core rules become a pointer. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-angular")?.guardrails ?? []).find((entry) => entry.id === "angular-no-duplicate-core-rules");
assert.ok(rule, "rule not found: angular-no-duplicate-core-rules");

const check = (code, fileName = "skills/rule-frontend-angular/SKILL.md") => rule.check(code, { fileName });

test("angular-no-duplicate-core-rules rejects restated core rules", () => {
  const code = "1. **Zero CSS classes** - only element selectors.\n2. **Zero inline styles** - external CSS files.\n";
  const report = check(code);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /core rules|styleguide/i);
});

test("angular-no-duplicate-core-rules accepts a pointer and skips non-docs", () => {
  assert.equal(check("The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html.\n").pass, true);
  assert.match(check("1. **Zero CSS classes**\n", "src/app/app.component.ts").note, /skip/i);
});
