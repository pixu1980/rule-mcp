/** Red suite for angular-aux-served: auxiliary files are served or declared by the body. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-angular")?.guardrails ?? []).find((entry) => entry.id === "angular-aux-served");
assert.ok(rule, "rule not found: angular-aux-served");

const fileName = "skills/rule-frontend-angular/SKILL.md";
const check = (code, fileList) => rule.check(code, { fileName, fileList });

test("angular-aux-served rejects an auxiliary file neither served nor declared", () => {
  const report = check("## Tools\n\nNo file named.\n", [fileName, "skills/rule-frontend-angular/checklists/decision-matrix.md"]);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /checklists\/decision-matrix\.md/);
});

test("angular-aux-served accepts served or declared files and skips without a file list", () => {
  assert.equal(check("## Tools\n\nSee references/decision-matrix.md.\n", [fileName, "skills/rule-frontend-angular/references/decision-matrix.md"]).pass, true);
  assert.equal(check("## Tools\n\nRead decision-matrix.md.\n", [fileName, "skills/rule-frontend-angular/checklists/decision-matrix.md"]).pass, true);
  assert.match(rule.check("## Tools\n", { fileName }).note, /file list/i);
});
