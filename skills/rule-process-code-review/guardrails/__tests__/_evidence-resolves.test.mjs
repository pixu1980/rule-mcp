/** Red suite for review-evidence-resolves: paths, anchors and file URLs resolve from the repository root. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-code-review")?.guardrails ?? []).find((entry) => entry.id === "review-evidence-resolves");
assert.ok(rule, "rule not found: review-evidence-resolves");

const table = (evidence) =>
  ["# Review", "", "| Finding | Severity | Status | Evidence | Summary |", "| --- | --- | --- | --- | --- |", `| F1 | high | open | ${evidence} | Summary |`, ""].join("\n");
const files = ["docs/audits/security.md", "docs/reviews/security.md"];

test("review-evidence-resolves passes a path, an anchor and a file URL", () => {
  for (const evidence of ["docs/audits/security.md", "docs/audits/security.md#findings", "file:///docs/audits/security.md#findings", "[audit](file:///docs/audits/security.md)"]) {
    assert.equal(rule.check(table(evidence), { fileName: "docs/reviews/security.md", fileList: files }).pass, true, `${evidence} must pass`);
  }
});

test("review-evidence-resolves rejects a path that does not resolve", () => {
  for (const evidence of ["docs/audits/missing.md", "../outside.md", "docs/audits/missing.md#findings"]) {
    const report = rule.check(table(evidence), { fileName: "docs/reviews/security.md", fileList: files });

    assert.equal(report.pass, false, `${evidence} must fail`);
    assert.match(report.detail.join(" "), /resolve|missing/i);
  }
});

test("review-evidence-resolves skips without a file list or outside a review document", () => {
  assert.match(rule.check(table("docs/audits/missing.md"), { fileName: "docs/reviews/security.md" }).note, /file list/i);
  assert.match(rule.check(table("docs/audits/missing.md"), { fileName: "README.md", fileList: files }).note, /skip/i);
});
