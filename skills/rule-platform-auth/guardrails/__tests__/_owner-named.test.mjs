/** Red suite for auth-owner-named: delegated sections name the owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-auth")?.guardrails ?? []).find((entry) => entry.id === "auth-owner-named");
assert.ok(rule, "rule not found: auth-owner-named");

const AUTH = "skills/rule-platform-auth/SKILL.md";
const check = (code) => rule.check(code, { fileName: AUTH });

test("auth-owner-named passes a delegating section naming an owner skill", () => {
  assert.equal(check("## See also\n\n- [rule-backend-security](../rule-backend-security/SKILL.md) - lifecycle\n").pass, true);
  assert.equal(check("## Lifecycle\n\nSee rule-backend-security for revocation and logout.\n").pass, true);
});

test("auth-owner-named rejects a delegating section with no owner", () => {
  for (const code of ["## See also\n\n- [backend guide](../backend/SKILL.md)\n", "## Lifecycle\n\nSee the backend skill for details.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /owner|delegat|See also|lifecycle/iu);
    assert.match(result.suggestion, /rule-backend-security|rule-[a-z-]+|owner skill/iu);
  }
});
