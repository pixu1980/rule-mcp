/** Red suite for library-semver-language: semver and deprecation wording follows the release owner. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-library")?.guardrails ?? []).find((entry) => entry.id === "library-semver-language");
assert.ok(rule, "rule not found: library-semver-language");

const LIB = "skills/rule-platform-library/SKILL.md";
const check = (code) => rule.check(code, { fileName: LIB });

test("library-semver-language passes the release owner's vocabulary", () => {
  assert.equal(check("Breaking changes bump major; new features bump minor; fixes bump patch.\n").pass, true);
  assert.equal(check("Mark deprecated exports with @deprecated and a migration path; remove them at the next major.\n").pass, true);
  assert.equal(check("Semantic versioning - breaking changes bump major, new features bump minor, fixes bump patch.\n").pass, true, "comma-separated valid mapping passes");
});

test("library-semver-language rejects contradictory semver or deprecation wording", () => {
  for (const code of [
    "Breaking changes bump the minor version; new features bump the patch.\n",
    "New features bump major and fixes bump minor.\n",
    "Remove deprecated APIs immediately in a patch release.\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /semver|major|minor|patch|deprecat|release owner/iu);
    assert.match(result.suggestion, /rule-process-npm-release|semantic versioning|major|minor|patch|deprecat/iu);
  }
});
