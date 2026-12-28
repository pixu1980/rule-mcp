/** Red suite for ci-provenance: Builds carry provenance metadata. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops")?.guardrails ?? []).find((entry) => entry.id === "ci-provenance");
assert.ok(rule, "rule not found: ci-provenance");
const FILE_LIST = undefined;
const BAD = "build:\n  stage: build\n  script:\n    - docker build -t app .\n";
const GOOD = "build:\n  stage: build\n  script:\n    - docker build -t app .\n    - cosign attest --predicate provenance.json app\n";
const check = (code, fileName = ".gitlab-ci.yml", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("ci-provenance rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /provenance|attestation|metadata/i);
});
test("ci-provenance accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
