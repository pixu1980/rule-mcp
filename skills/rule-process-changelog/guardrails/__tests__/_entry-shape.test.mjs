/** Red suite for changelog-entry-shape: entries under a release heading use the generated form. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-changelog")?.guardrails ?? []).find((entry) => entry.id === "changelog-entry-shape");
assert.ok(rule, "rule not found: changelog-entry-shape");

const good =
  "# Changelog\n\nGenerated from the commits.\n\n## [1.1.0] - 2026-06-15\n\n### Added\n\n- **installer**: back up before writing (`ade151b`)\n- **BREAKING** **api**: the receipt is required (`36016f6`)\n";
const bad = "# Changelog\n\n## [1.1.0] - 2026-06-15\n\n### Added\n\n- free prose about the feature\n";
const optedOut = "<!-- changelog: hand-written -->\n# Changelog\n\n## [1.1.0]\n\n- anything goes here\n";

test("changelog-entry-shape passes generated entries and an explicit opt-out", () => {
  assert.equal(rule.check(good, { fileName: "CHANGELOG.md" }).pass, true);
  assert.equal(rule.check(optedOut, { fileName: "CHANGELOG.md" }).pass, true);
  assert.equal(rule.check(readFileSync(new URL("../../../../../CHANGELOG.md", import.meta.url), "utf8"), { fileName: "CHANGELOG.md" }).pass, true);
});

test("changelog-entry-shape rejects free-prose bullets under a release heading", () => {
  const report = rule.check(bad, { fileName: "CHANGELOG.md" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /free prose/);
});
