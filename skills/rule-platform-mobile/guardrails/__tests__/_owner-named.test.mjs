/** Red suite for mobile-owner-named: delegated sections name the owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-mobile")?.guardrails ?? []).find((entry) => entry.id === "mobile-owner-named");
assert.ok(rule, "rule not found: mobile-owner-named");

const MOBILE = "skills/rule-platform-mobile/SKILL.md";
const check = (code) => rule.check(code, { fileName: MOBILE });

test("mobile-owner-named passes a delegating section naming an owner skill", () => {
  assert.equal(check("## See also\n\n- [rule-process-tdd](../rule-process-tdd/SKILL.md) - testing\n").pass, true);
  assert.equal(check("## Testing\n\nSee rule-process-tdd for the jest-expo setup.\n").pass, true);
});

test("mobile-owner-named rejects a delegating section naming no owner", () => {
  for (const code of ["## See also\n\n- [expo docs](https://docs.expo.dev/)\n", "## Testing\n\nSee the testing guide for details.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /owner|delegat|See also|testing/iu);
    assert.match(result.suggestion, /rule-process-tdd|rule-[a-z-]+|owner skill/iu);
  }
});
