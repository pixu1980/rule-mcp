/** Red suite for library-owner-named: delegated sections name the owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-library")?.guardrails ?? []).find((entry) => entry.id === "library-owner-named");
assert.ok(rule, "rule not found: library-owner-named");

const LIB = "skills/rule-platform-library/SKILL.md";
const check = (code) => rule.check(code, { fileName: LIB });

test("library-owner-named passes a delegating section naming an owner skill", () => {
  assert.equal(check("## See also\n\n- [rule-process-npm-release](../rule-process-npm-release/SKILL.md) - publishing\n").pass, true);
  assert.equal(check("## Publishing\n\nSee rule-process-npm-release for publishing.\n").pass, true);
});

test("library-owner-named rejects a delegating section naming no owner", () => {
  for (const code of ["## See also\n\n- [npm docs](https://docs.npmjs.com/)\n", "## Publishing\n\nSee the release guide for details.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /owner|delegat|See also|publishing/iu);
    assert.match(result.suggestion, /rule-process-npm-release|rule-[a-z-]+|owner skill/iu);
  }
});
