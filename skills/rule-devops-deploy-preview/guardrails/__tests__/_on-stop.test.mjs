/** Red suite for preview-on-stop: the deploy environment names its on_stop cleanup job. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-on-stop");
assert.ok(rule, "rule not found: preview-on-stop");
const fileName = ".gitlab-ci.preview.yml";
const check = (code) => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("preview-on-stop rejects a deploy environment without on_stop", () => {
  const report = check("deploy_review_app:\n  environment:\n    name: review/$CI_MERGE_REQUEST_IID\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /on_stop/);
});
test("preview-on-stop accepts on_stop and skips non-CI files", () => {
  assert.equal(check("deploy_review_app:\n  environment:\n    on_stop: stop_review_app\n").pass, true);
  assert.match(rule.check("no on_stop", { fileName: "review-app.yaml" }).note, /skip/i);
});
