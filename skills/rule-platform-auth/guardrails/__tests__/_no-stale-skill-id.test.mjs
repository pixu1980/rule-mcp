/** Red suite for auth-no-stale-skill-id: every skill id names an existing skill directory. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-auth")?.guardrails ?? []).find((entry) => entry.id === "auth-no-stale-skill-id");
assert.ok(rule, "rule not found: auth-no-stale-skill-id");

const AUTH = "skills/rule-platform-auth/SKILL.md";
const SECURITY = "skills/rule-backend-security/SKILL.md";
const check = (code, fileList = [AUTH, SECURITY]) => rule.check(code, { fileName: AUTH, fileList });

test("auth-no-stale-skill-id passes existing ids and non-skill tokens", () => {
  assert.equal(check("Use rule-backend-security for lifecycle.\n").pass, true);
  assert.equal(check("Run /rule-handoff with rule-mcp-allow and rule-id.\n").pass, true);
});

test("auth-no-stale-skill-id rejects an id with no skill directory", () => {
  const result = check("Use rule-platform-missing for auth.\n", [AUTH]);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /stale|rule-platform-missing|missing|skill/iu);
  assert.match(result.suggestion, /existing skill|rename|remove/iu);
  assert.match(rule.check("Use rule-platform-missing.\n", { fileName: AUTH }).note, /skip/i);
});
