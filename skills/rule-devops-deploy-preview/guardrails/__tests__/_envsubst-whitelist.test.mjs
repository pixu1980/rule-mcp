/** Red suite for preview-envsubst-whitelist: envsubst lists placeholders explicitly. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-envsubst-whitelist");
assert.ok(rule, "rule not found: preview-envsubst-whitelist");
const fileName = ".gitlab-ci.preview.yml";
const check = (code) => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("preview-envsubst-whitelist rejects bare envsubst with no placeholder whitelist", () => {
  const report = check("script:\n  - envsubst < .do/review-app.yaml > /tmp/review-app.yaml\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /envsubst|whitelist/i);
});
test("preview-envsubst-whitelist accepts an explicit whitelist and skips non-CI files", () => {
  assert.equal(check("script:\n  - envsubst '${APP_NAME} ${DO_REGISTRY_NAME} ${IMAGE_TAG}' < .do/review-app.yaml > /tmp/out.yaml\n").pass, true);
  assert.match(rule.check("envsubst < x.yaml", { fileName: "review-app.yaml" }).note, /skip/i);
});
