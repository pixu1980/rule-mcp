/** Red suite for library-changelog-generated: CHANGELOG.md is generated, never hand-written. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-library")?.guardrails ?? []).find((entry) => entry.id === "library-changelog-generated");
assert.ok(rule, "rule not found: library-changelog-generated");

const LIB = "skills/rule-platform-library/SKILL.md";
const check = (code) => rule.check(code, { fileName: LIB });

test("library-changelog-generated passes pointers to the generated changelog", () => {
  assert.equal(check("CHANGELOG.md comes from rule-process-changelog at the release tag.\n").pass, true);
  assert.equal(check("The release owner generates CHANGELOG.md; this skill does not format it.\n").pass, true);
});

test("library-changelog-generated rejects hand-written or hand-formatted changelog instructions", () => {
  for (const code of [
    "Update CHANGELOG.md by hand before the release.\n",
    "## Changelog Format\n\nKeep a hand-written list of changes.\n",
    "Format CHANGELOG.md manually with the version heading.\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /changelog|hand|generated/iu);
    assert.match(result.suggestion, /rule-process-changelog|generated/iu);
  }
});
