/** Red suite for changelog-omitted-types-stated: generated changelogs name the omitted commit types. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-changelog")?.guardrails ?? []).find((entry) => entry.id === "changelog-omitted-types-stated");
assert.ok(rule, "rule not found: changelog-omitted-types-stated");

const good = "Generated from the commits.\n\n`chore`, `ci`, `build`, `test` and `style` commits do not become entries.\n";
const bad = "Generated from the commits.\n\nSome commits do not become entries.\n";
const optedOut = "<!-- changelog: hand-written -->\n# Changelog\n\n- our own notes\n";

test("changelog-omitted-types-stated passes a preamble listing every omitted type and an explicit opt-out", () => {
  assert.equal(rule.check(good, { fileName: "CHANGELOG.md" }).pass, true);
  assert.equal(rule.check(optedOut, { fileName: "CHANGELOG.md" }).pass, true);
  assert.equal(rule.check(readFileSync(new URL("../../../../../CHANGELOG.md", import.meta.url), "utf8"), { fileName: "CHANGELOG.md" }).pass, true);
});

test("changelog-omitted-types-stated rejects a generated changelog that never names the omitted types", () => {
  const report = rule.check(bad, { fileName: "CHANGELOG.md" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /chore|ci|build|test|style/);
});
