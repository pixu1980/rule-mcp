/** Red suite for review-pr-template: the four filename spellings and every required section. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-code-review")?.guardrails ?? []).find((entry) => entry.id === "review-pr-template");
assert.ok(rule, "rule not found: review-pr-template");

const good = [
  "# Pull request",
  "",
  "## Problem",
  "What is wrong.",
  "## Outcome",
  "What changes.",
  "## Non-goals",
  "What stays out.",
  "## Risks",
  "What could fail.",
  "## Verification",
  "Commands run.",
  "",
].join("\n");

const SPELLINGS = [
  ".github/pull_request_template.md",
  ".github/PULL_REQUEST_TEMPLATE.md",
  "docs/pull_request_template.md",
  "docs/PULL_REQUEST_TEMPLATE.md",
  "pull_request_template.md",
  "PULL_REQUEST_TEMPLATE.md",
];

test("review-pr-template accepts every filename spelling and a complete template", () => {
  for (const fileName of SPELLINGS) {
    assert.equal(rule.check(good, { fileName }).pass, true, `${fileName} must be accepted`);
  }
  assert.match(rule.check("export const x = 1;\n", { fileName: "src/index.js" }).note, /skip/i);
});

test("review-pr-template rejects a template missing each required shape", () => {
  for (const heading of ["Problem", "Outcome", "Non-goals", "Risks", "Verification"]) {
    const bad = good.replace(`## ${heading}\n`, "");
    const report = rule.check(bad, { fileName: ".github/PULL_REQUEST_TEMPLATE.md" });

    assert.equal(report.pass, false, `missing ${heading} must fail`);
    assert.match(report.detail.join(" "), new RegExp(heading, "iu"));
  }
});

test("review-pr-template rejects a GitHub repository with no template and ignores another forge", () => {
  const missing = rule.check("# README\n", { fileName: "README.md", fileList: [".github/workflows/ci.yml", "README.md"] });

  assert.equal(missing.pass, false);
  assert.equal(rule.check("# README\n", { fileName: "README.md", fileList: [".gitlab-ci.yml", "README.md"] }).pass, true);
  assert.equal(rule.check(good, { fileName: ".github/PULL_REQUEST_TEMPLATE.md", fileList: [".github/workflows/ci.yml", ".github/PULL_REQUEST_TEMPLATE.md"] }).pass, true);
});
