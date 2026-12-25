/** Red suite for angular-css-modules-consistent: the body must not forbid CSS Modules. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-angular")?.guardrails ?? []).find((entry) => entry.id === "angular-css-modules-consistent");
assert.ok(rule, "rule not found: angular-css-modules-consistent");

const check = (code, fileName = "skills/rule-frontend-angular/SKILL.md") => rule.check(code, { fileName });

test("angular-css-modules-consistent rejects a body that forbids CSS Modules", () => {
  for (const code of ["No CSS Modules in this codebase.\n", "CSS Modules are forbidden here.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /CSS Modules/i);
  }
});

test("angular-css-modules-consistent accepts allowed CSS Modules and skips non-docs", () => {
  assert.equal(check("CSS Modules are allowed beside Angular styleUrl.\n").pass, true);
  assert.match(check("No CSS Modules.\n", "src/app/app.component.ts").note, /skip/i);
});
