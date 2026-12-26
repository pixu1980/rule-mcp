/** Red suite for vue-scaffold-terminated: the scaffold block closes on an exact heading. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-vue")?.guardrails ?? []).find((entry) => entry.id === "vue-scaffold-terminated");
assert.ok(rule, "rule not found: vue-scaffold-terminated");

const check = (code, fileName = "skills/rule-frontend-vue/SKILL.md") => rule.check(code, { fileName });

test("vue-scaffold-terminated rejects a decorated Guardrails heading", () => {
  const code = "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails (Testable Assertions)\n\n- [ ] check\n";
  const report = check(code);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /scaffold/i);
});

test("vue-scaffold-terminated accepts an exact terminator, no block and skips non-docs", () => {
  assert.equal(check("## Project Scaffolding\n\nGenerate config.\n\n## Guardrails\n\n- [ ] check\n").pass, true);
  assert.equal(check("## Overview\n\nNo block.\n").pass, true);
  assert.match(check("## Project Scaffolding\n\n## Guardrails (x)\n", "README.txt").note, /skip/i);
});
