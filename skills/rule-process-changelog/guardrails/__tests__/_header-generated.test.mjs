/** Red suite for changelog-header-generated: generated changelogs open with the preamble or a marker. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-changelog")?.guardrails ?? []).find((entry) => entry.id === "changelog-header-generated");
assert.ok(rule, "rule not found: changelog-header-generated");

const preamble = "# Changelog\n\nGenerated from the commits by `scripts/build/changelog/index.mjs`. Edits made here are overwritten.\n\n## [1.0.0]\n";
const handWritten = "<!-- changelog: hand-written -->\n# Changelog\n\n## [1.0.0]\n\n- whatever we wrote\n";
const bad = "# Changelog\n\n## [1.0.0] - 2026-01-01\n\n### Added\n\n- A feature\n";

test("changelog-header-generated passes the generated preamble and an explicit opt-out", () => {
  assert.equal(rule.check(preamble, { fileName: "CHANGELOG.md" }).pass, true);
  assert.equal(rule.check(handWritten, { fileName: "CHANGELOG.md" }).pass, true);
  assert.equal(rule.check(readFileSync(new URL("../../../../../CHANGELOG.md", import.meta.url), "utf8"), { fileName: "CHANGELOG.md" }).pass, true);
});

test("changelog-header-generated rejects a hand-written header with no preamble or marker", () => {
  const report = rule.check(bad, { fileName: "CHANGELOG.md" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /preamble|marker/);
  assert.match(rule.check("export const x = 1;\n", { fileName: "src/index.js" }).note, /skip/i);
});
