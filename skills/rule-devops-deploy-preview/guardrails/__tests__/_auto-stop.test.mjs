/** Red suite for preview-auto-stop: previews carry an auto_stop_in safety net. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-auto-stop");
assert.ok(rule, "rule not found: preview-auto-stop");
const fileName = ".gitlab-ci.preview.yml";
const check = (code) => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("preview-auto-stop rejects an environment without auto_stop_in", () => {
  const report = check("deploy_review_app:\n  environment:\n    name: review/$CI_MERGE_REQUEST_IID\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /auto_stop_in/);
});
test("preview-auto-stop accepts auto_stop_in and skips non-CI files", () => {
  assert.equal(check("deploy_review_app:\n  environment:\n    auto_stop_in: 3 days\n").pass, true);
  assert.match(rule.check("no expiry", { fileName: "review-app.yaml" }).note, /skip/i);
});
