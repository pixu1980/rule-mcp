/** Red suite for meta-no-stale-skill-id: every skill id names an existing skill directory. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta-astro")?.guardrails ?? []).find((entry) => entry.id === "meta-no-stale-skill-id");
assert.ok(rule, "rule not found: meta-no-stale-skill-id");

const ASTRO = "skills/rule-meta-astro/SKILL.md";
const COMMENTS = "skills/rule-styleguide-comments/SKILL.md";
const check = (code, fileList = [ASTRO, COMMENTS]) => rule.check(code, { fileName: ASTRO, fileList });

test("meta-no-stale-skill-id passes existing ids and non-skill tokens", () => {
  assert.equal(check("Use rule-styleguide-comments for comments.\n").pass, true);
  assert.equal(check("Run /rule-handoff with rule-mcp-allow and rule-id.\n").pass, true);
});

test("meta-no-stale-skill-id rejects an id with no skill directory", () => {
  const result = check("Use rule-styleguide-missing for comments.\n", [ASTRO]);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /stale|rule-styleguide-missing|missing|skill/iu);
  assert.match(result.suggestion, /existing skill|rename|remove/iu);
  assert.match(rule.check("Use rule-styleguide-missing.\n", { fileName: ASTRO }).note, /skip/i);
});
