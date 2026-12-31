/** Red suite for meta-no-duplicate-core-rules: core markup and CSS rules collapse to a pointer. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta-astro")?.guardrails ?? []).find((entry) => entry.id === "meta-no-duplicate-core-rules");
assert.ok(rule, "rule not found: meta-no-duplicate-core-rules");

const ASTRO = "skills/rule-meta-astro/SKILL.md";
const check = (code) => rule.check(code, { fileName: ASTRO });

test("meta-no-duplicate-core-rules passes a pointer to the owners", () => {
  assert.equal(check("The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html.\n").pass, true);
  assert.equal(check("## Islands\n\nHydrate only interactive components.\n").pass, true);
});

test("meta-no-duplicate-core-rules rejects restated core rules", () => {
  for (const code of [
    "1. **Zero CSS classes** - only element selectors.\n",
    "2. **Zero inline styles** - external CSS files.\n",
    "3. **Flex first** - grid only for named areas.\n",
    "4. **Semantic HTML is mandatory** - use sections.\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /core rules|zero css|zero inline|flex|semantic|duplicate/iu);
    assert.match(result.suggestion, /rule-styleguide-css|rule-styleguide-html|pointer|owner/iu);
  }
});
