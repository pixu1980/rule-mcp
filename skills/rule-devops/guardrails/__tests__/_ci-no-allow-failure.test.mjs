/** Red suite for ci-no-allow-failure: Failing CI gates cannot be hidden. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops")?.guardrails ?? []).find((entry) => entry.id === "ci-no-allow-failure");
assert.ok(rule, "rule not found: ci-no-allow-failure");
const FILE_LIST = undefined;
const BAD = "test:\n  allow_failure: true\n  script:\n    - npm test\n";
const GOOD = "test:\n  allow_failure: false\n  script:\n    - npm test\n";
const check = (code, fileName = ".gitlab-ci.yml", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("ci-no-allow-failure rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /allow_failure|failure/i);
});
test("ci-no-allow-failure accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
