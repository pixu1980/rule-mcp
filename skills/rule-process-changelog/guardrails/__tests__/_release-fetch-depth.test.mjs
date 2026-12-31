/** Red suite for changelog-release-fetch-depth: history-reading workflows use fetch-depth 0. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-changelog")?.guardrails ?? []).find((entry) => entry.id === "changelog-release-fetch-depth");
assert.ok(rule, "rule not found: changelog-release-fetch-depth");

const workflow = (checkout) =>
  `jobs:\n  release-preview:\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1\n${checkout}      - run: node scripts/build/changelog/index.mjs --check\n`;
const good = workflow("        with:\n          fetch-depth: 0\n");
const bad = workflow("        with:\n          persist-credentials: false\n");
const noHistory = "jobs:\n  lint:\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1\n      - run: pnpm lint\n";

test("changelog-release-fetch-depth passes full-history and no-history workflows", () => {
  assert.equal(rule.check(good, { fileName: ".github/workflows/ci.yml" }).pass, true);
  assert.equal(rule.check(noHistory, { fileName: ".github/workflows/ci.yml" }).pass, true);
  assert.match(rule.check(good, { fileName: "scripts/README.md" }).note, /skip/i);
});

test("changelog-release-fetch-depth rejects a history-reading job with a shallow checkout", () => {
  const report = rule.check(bad, { fileName: ".github/workflows/ci.yml" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /fetch-depth/);
});
