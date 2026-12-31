/** Red suite for ci-image-digest-pinned: CI images are pinned by digest. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops")?.guardrails ?? []).find((entry) => entry.id === "ci-image-digest-pinned");
assert.ok(rule, "rule not found: ci-image-digest-pinned");
const FILE_LIST = undefined;
const BAD = "build:\n  image: node:22-alpine\n  script:\n    - npm ci\n";
const GOOD = "build:\n  image: node:22-alpine@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef\n  script:\n    - npm ci\n";
const check = (code, fileName = ".gitlab-ci.yml", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("ci-image-digest-pinned rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /digest|pinned|image/i);
});
test("ci-image-digest-pinned accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
