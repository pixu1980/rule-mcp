/** Red suite for validation-unsourced-pattern: country formats cite a standard. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-validation")?.guardrails ?? []).find((entry) => entry.id === "validation-unsourced-pattern");
assert.ok(rule, "rule not found: validation-unsourced-pattern");
const check = (code, fileName = "skills/rule-data-validation/SKILL.md") => rule.check(code, { fileName });
test("validation-unsourced-pattern rejects country format sections with no standard", () => {
  const report = check("## Postal Codes\n\n| Country | Pattern |\n| --- | --- |\n| Italy | ^\\d{5}$ |\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /standard|source|cite|cited/i);
});
test("validation-unsourced-pattern accepts a cited standard and skips other docs", () => {
  assert.equal(check("## Postal Codes\n\nSource: national postal authority formats.\n\n| Country | Pattern |\n| --- | --- |\n| Italy | ^\\d{5}$ |\n").pass, true);
  assert.match(check("## Postal Codes\n\n| Italy | ^\\d{5}$ |\n", "README.md").note, /skip/i);
});
