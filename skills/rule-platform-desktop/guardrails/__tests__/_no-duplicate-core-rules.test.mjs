/** Red suite for desktop-no-duplicate-core-rules: inherited markup and CSS rules collapse to pointers. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-desktop")?.guardrails ?? []).find((entry) => entry.id === "desktop-no-duplicate-core-rules");
assert.ok(rule, "rule not found: desktop-no-duplicate-core-rules");

const SKILL = "skills/rule-platform-desktop/SKILL.md";
const check = (code) => rule.check(code, { fileName: SKILL });

test("desktop-no-duplicate-core-rules passes a pointer to the owners", () => {
  assert.equal(check("## Core rules\n\nThe markup and CSS rules live in rule-styleguide-html and rule-styleguide-css.\n").pass, true);
  assert.equal(check("## Security\n\nKeep contextIsolation true.\n").pass, true);
});

test("desktop-no-duplicate-core-rules rejects restated core rules", () => {
  for (const code of [
    "## Core Rules (inherited from rule-mcp skills)\n\n1. **Zero CSS classes** - only element selectors.\n",
    "## Core rules\n\n2. **Zero inline styles** - all styling in external `.css` files via `adoptedStyleSheets`.\n",
    "## Core rules\n\n3. **Flex first** - `display: grid` only for named areas.\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /core rule|duplicate|restate|Zero CSS|Zero inline|Flex first/iu);
    assert.match(result.suggestion, /pointer|owner|rule-styleguide/iu);
  }
});
