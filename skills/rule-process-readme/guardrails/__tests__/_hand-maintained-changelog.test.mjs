/** Red suite for readme-no-hand-maintained-changelog: release notes delegate to the changelog. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-readme")?.guardrails ?? []).find((entry) => entry.id === "readme-no-hand-maintained-changelog");
assert.ok(rule, "rule not found: readme-no-hand-maintained-changelog");

test("readme-no-hand-maintained-changelog passes a delegated link and a README without a changelog", () => {
  const delegated = "# Widget\n\n## Changelog\n\nRelease notes are generated from the commits; see [CHANGELOG.md](CHANGELOG.md).\n";
  assert.equal(rule.check(delegated, { fileName: "README.md" }).pass, true);
  assert.equal(rule.check("# Widget\n\nA parser.\n", { fileName: "README.md" }).pass, true);
  assert.match(rule.check(delegated, { fileName: "docs/guide.md" }).note, /skip/i);
});

test("readme-no-hand-maintained-changelog rejects release notes written into the README", () => {
  const bad = "# Widget\n\n## Changelog\n\n- 1.2.0: faster parser\n- 1.1.0: fixed timeout\n";
  const report = rule.check(bad, { fileName: "README.md" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /changelog|release notes|hand/i);
});
