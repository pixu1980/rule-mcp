/** Red suite for library-no-local-publish: publishing belongs to the release owner. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-library")?.guardrails ?? []).find((entry) => entry.id === "library-no-local-publish");
assert.ok(rule, "rule not found: library-no-local-publish");

const LIB = "skills/rule-platform-library/SKILL.md";
const check = (code) => rule.check(code, { fileName: LIB });

test("library-no-local-publish passes pointers to the release owner", () => {
  assert.equal(check("Publishing is owned by rule-process-npm-release; this skill covers package shape.\n").pass, true);
  assert.equal(check("This skill covers the public API contract and dual build.\n").pass, true);
});

test("library-no-local-publish rejects a local publish step", () => {
  for (const code of ["Run `pnpm publish --access public` from the laptop.\n", "npm publish --access public\n", "Publish to pnpm.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /publish|local|rule-process-npm-release/iu);
    assert.match(result.suggestion, /rule-process-npm-release|release owner|link/iu);
  }
});
