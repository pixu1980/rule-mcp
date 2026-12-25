/** Red suite for mobile-no-stale-skill-id: every skill id names an existing skill directory. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-mobile")?.guardrails ?? []).find((entry) => entry.id === "mobile-no-stale-skill-id");
assert.ok(rule, "rule not found: mobile-no-stale-skill-id");

const MOBILE = "skills/rule-platform-mobile/SKILL.md";
const TDD = "skills/rule-process-tdd/SKILL.md";
const check = (code, fileList = [MOBILE, TDD]) => rule.check(code, { fileName: MOBILE, fileList });

test("mobile-no-stale-skill-id passes existing ids and non-skill tokens", () => {
  assert.equal(check("Use rule-process-tdd for tests.\n").pass, true);
  assert.equal(check("Run /rule-handoff with rule-mcp-allow and rule-id.\n").pass, true);
});

test("mobile-no-stale-skill-id rejects an id with no skill directory", () => {
  const result = check("Use rule-process-missing for tests.\n", [MOBILE]);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /stale|rule-process-missing|missing|skill/iu);
  assert.match(result.suggestion, /existing skill|rename|remove/iu);
  assert.match(rule.check("Use rule-process-missing.\n", { fileName: MOBILE }).note, /skip/i);
});
