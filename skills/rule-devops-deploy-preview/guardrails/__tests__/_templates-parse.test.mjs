/** Red suite for preview-templates-parse: templates are valid YAML. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-templates-parse");
assert.ok(rule, "rule not found: preview-templates-parse");
const check = (code, fileName = "review-app.yaml") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("preview-templates-parse rejects malformed YAML", () => {
  for (const code of ["name: preview\nservices: [unclosed\n", "name: preview\nservices\n  - name: web\n", "\tname: preview\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /YAML|parse/i);
  }
});
test("preview-templates-parse accepts valid YAML and skips non-templates", () => {
  assert.equal(check("name: ${APP_NAME}\nservices:\n  - name: web\n    http_port: 3000\n").pass, true);
  assert.match(check("not: [ yaml\n", "README.md").note, /skip/i);
});
