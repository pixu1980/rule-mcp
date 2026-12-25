/** Red suite for platform-no-stale-skill-id: every skill id names an existing skill directory. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-web")?.guardrails ?? []).find((entry) => entry.id === "platform-no-stale-skill-id");
assert.ok(rule, "rule not found: platform-no-stale-skill-id");

const WEB = "skills/rule-platform-web/SKILL.md";
const FRONTEND = "skills/rule-frontend/SKILL.md";
const check = (code, fileList = [WEB, FRONTEND]) => rule.check(code, { fileName: WEB, fileList });

test("platform-no-stale-skill-id passes existing ids and non-skill tokens", () => {
  assert.equal(check("Use rule-frontend for the UI.\n").pass, true);
  assert.equal(check("Run /rule-handoff with rule-mcp-allow and rule-id.\n").pass, true);
});

test("platform-no-stale-skill-id rejects an id with no skill directory", () => {
  const result = check("Use rule-frontend-missing for the UI.\n", [WEB]);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /stale|rule-frontend-missing|missing|skill/iu);
  assert.match(result.suggestion, /existing skill|rename|remove/iu);
  assert.match(rule.check("Use rule-frontend-missing.\n", { fileName: WEB }).note, /skip/i);
});
