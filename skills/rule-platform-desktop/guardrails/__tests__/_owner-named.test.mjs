/** Red suite for desktop-owner-named: a delegating section names its owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-desktop")?.guardrails ?? []).find((entry) => entry.id === "desktop-owner-named");
assert.ok(rule, "rule not found: desktop-owner-named");

const SKILL = "skills/rule-platform-desktop/SKILL.md";
const check = (code) => rule.check(code, { fileName: SKILL });

test("desktop-owner-named passes delegating sections that name a rule skill", () => {
  assert.equal(check("## See also\n\n- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) - CSS rules\n").pass, true);
  assert.equal(check("## Core rules\n\nSee rule-styleguide-html for markup and rule-styleguide-css for CSS.\n").pass, true);
});

test("desktop-owner-named rejects a delegating section naming no owner", () => {
  for (const code of ["## See also\n\n- [styleguide](../styleguide/SKILL.md)\n", "## Core rules\n\nSee the styleguide for details.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /owner|delegat|See also|styleguide|core rule/iu);
    assert.match(result.suggestion, /rule-[a-z-]+|owner skill/iu);
  }
});
