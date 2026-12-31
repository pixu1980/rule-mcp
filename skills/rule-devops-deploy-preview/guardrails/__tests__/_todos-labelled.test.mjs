/** Red suite for preview-todos-labelled: TODO markers say what to replace. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-todos-labelled");
assert.ok(rule, "rule not found: preview-todos-labelled");
const check = (code, fileName = "review-app.yaml") => rule.check(code, { fileName });
test("preview-todos-labelled rejects bare or vague TODO markers", () => {
  for (const code of ["# TODO\nname: preview\n", "# TODO adapt\nname: preview\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /TODO/i);
  }
});
test("preview-todos-labelled accepts a labelled marker and skips non-templates", () => {
  assert.equal(check("# TODO adapt: set region. fra or nearest.\nregion: fra\n").pass, true);
  assert.match(check("# TODO\n", "README.md").note, /skip/i);
});
