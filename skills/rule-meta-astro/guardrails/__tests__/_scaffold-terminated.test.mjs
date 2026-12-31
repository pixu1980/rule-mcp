/** Red suite for meta-scaffold-terminated: a scaffold block must close after its start. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta-astro")?.guardrails ?? []).find((entry) => entry.id === "meta-scaffold-terminated");
assert.ok(rule, "rule not found: meta-scaffold-terminated");

const ASTRO = "skills/rule-meta-astro/SKILL.md";
const check = (code) => rule.check(code, { fileName: ASTRO });

test("meta-scaffold-terminated passes ordered blocks and bodies without one", () => {
  assert.equal(check("## Project Scaffolding\n\n```astro\n---\n---\n```\n\n## Guardrails\n\n- checks\n").pass, true);
  assert.equal(check("## Islands\n\nHydrate only interactive components.\n").pass, true);
  assert.equal(check("## Project Scaffolding\n\n### package.json\n\n```json\n{}\n```\n").pass, true, "templates running to EOF with no later section pass");
});

test("meta-scaffold-terminated rejects a block with no Guardrails after the start", () => {
  for (const code of [
    "## Guardrails\n\n- checks\n\n## Project Scaffolding\n\n```astro\n---\n---\n```\n\n## See also\n\n- [rule-meta](../rule-meta/SKILL.md)\n",
    "## Project Scaffolding\n\n```astro\n---\n---\n```\n\n## See also\n\n- [rule-meta](../rule-meta/SKILL.md)\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /scaffold|guardrails|terminat|parser|EOF|See-also/iu);
    assert.match(result.suggestion, /## Guardrails|end marker|above|terminat/iu);
  }
});
