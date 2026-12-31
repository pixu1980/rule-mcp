/** Red suite for vue-aux-served: auxiliary files are served or declared by the body. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-vue")?.guardrails ?? []).find((entry) => entry.id === "vue-aux-served");
assert.ok(rule, "rule not found: vue-aux-served");

const fileName = "skills/rule-frontend-vue/SKILL.md";
const check = (code, fileList) => rule.check(code, { fileName, fileList });

test("vue-aux-served rejects an unserved auxiliary file", () => {
  const report = check("## Tools\n\nNo file named.\n", [fileName, "skills/rule-frontend-vue/checklists/decision-matrix.md"]);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /checklists\/decision-matrix\.md/);
});

test("vue-aux-served accepts served or declared files and skips without a file list", () => {
  assert.equal(check("## Tools\n\nSee references/checklists/decision-matrix.md.\n", [fileName, "skills/rule-frontend-vue/references/checklists/decision-matrix.md"]).pass, true);
  assert.equal(check("## Tools\n\nRead decision-matrix.md.\n", [fileName, "skills/rule-frontend-vue/checklists/decision-matrix.md"]).pass, true);
  assert.match(rule.check("## Tools\n", { fileName }).note, /file list/i);
});
