/** Red suite for preview-no-secrets-spec: App Spec values are placeholders or SECRET references. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-no-secrets-spec");
assert.ok(rule, "rule not found: preview-no-secrets-spec");
const check = (code, fileName = "review-app.yaml") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("preview-no-secrets-spec rejects a literal secret value", () => {
  const report = check("envs:\n  - key: API_TOKEN\n    value: ghp_literalSecret\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /secret/i);
});
test("preview-no-secrets-spec accepts placeholders and SECRET references and skips non-templates", () => {
  assert.equal(check('envs:\n  - key: API_TOKEN\n    value: "${API_TOKEN}"\n').pass, true);
  assert.equal(check("envs:\n  - key: DB_PASSWORD\n    type: SECRET\n").pass, true);
  assert.match(check("API_TOKEN=literal\n", "README.md").note, /skip/i);
});
