/** Red suite for platform-owner-named: delegated sections name the owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-web")?.guardrails ?? []).find((entry) => entry.id === "platform-owner-named");
assert.ok(rule, "rule not found: platform-owner-named");

const WEB = "skills/rule-platform-web/SKILL.md";
const check = (code) => rule.check(code, { fileName: WEB });

test("platform-owner-named passes a delegating section naming an owner skill", () => {
  assert.equal(check("## See also\n\n- [rule-frontend](../rule-frontend/SKILL.md) - framework choice\n").pass, true);
  assert.equal(check("## Core Rules\n\nSee rule-styleguide-css and rule-styleguide-html.\n").pass, true);
});

test("platform-owner-named rejects a delegating section naming no owner", () => {
  for (const code of ["## See also\n\n- [web docs](https://developer.mozilla.org/)\n", "## Performance\n\nSee the performance guide.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /owner|delegat|See also|performance/iu);
    assert.match(result.suggestion, /rule-frontend|rule-[a-z-]+|owner skill/iu);
  }
});
