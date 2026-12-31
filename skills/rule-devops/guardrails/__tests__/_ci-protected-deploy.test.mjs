/** Red suite for ci-protected-deploy: Deploy jobs run on a protected ref. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops")?.guardrails ?? []).find((entry) => entry.id === "ci-protected-deploy");
assert.ok(rule, "rule not found: ci-protected-deploy");
const FILE_LIST = undefined;
const BAD = "deploy:\n  stage: deploy\n  script:\n    - ./deploy.sh\n";
const GOOD = "deploy:\n  stage: deploy\n  rules:\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH\n  script:\n    - ./deploy.sh\n";
const check = (code, fileName = ".gitlab-ci.yml", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("ci-protected-deploy rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /protected|deploy|ref/i);
});
test("ci-protected-deploy accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
