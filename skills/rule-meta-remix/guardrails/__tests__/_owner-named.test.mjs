/** Red suite for meta-owner-named: delegated sections name the owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta-remix")?.guardrails ?? []).find((entry) => entry.id === "meta-owner-named");
assert.ok(rule, "rule not found: meta-owner-named");

const REMIX = "skills/rule-meta-remix/SKILL.md";
const check = (code) => rule.check(code, { fileName: REMIX });

test("meta-owner-named passes a delegating section naming an owner skill", () => {
  assert.equal(check("## See also\n\n- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) - CSS rules\n").pass, true);
  assert.equal(check("## File tree\n\nSee rule-styleguide-file-tree for the layout.\n").pass, true);
});

test("meta-owner-named rejects a delegating section naming no owner", () => {
  for (const code of ["## See also\n\n- [web docs](https://developer.mozilla.org/)\n", "## File tree\n\nSee the project tree guide.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /owner|delegat|See also|file tree/iu);
    assert.match(result.suggestion, /rule-styleguide|rule-[a-z-]+|owner skill/iu);
  }
});
