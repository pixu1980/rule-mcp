/** Red suite for platform-no-second-chooser: rule-frontend owns the framework chooser. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-web")?.guardrails ?? []).find((entry) => entry.id === "platform-no-second-chooser");
assert.ok(rule, "rule not found: platform-no-second-chooser");

const WEB = "skills/rule-platform-web/SKILL.md";
const FRONTEND = "skills/rule-frontend/SKILL.md";
const table = "| Framework | Skill |\n| --- | --- |\n| React | rule-frontend-react |\n| Vue | rule-frontend-vue |\n";
const check = (code, fileName = WEB) => rule.check(code, { fileName });

test("platform-no-second-chooser passes pointers and the owner table", () => {
  assert.equal(check("Choose a framework with rule-frontend; this skill covers web platform concerns.\n").pass, true);
  assert.equal(check(table, FRONTEND).pass, true, "rule-frontend keeps the one framework chooser");
});

test("platform-no-second-chooser rejects a framework table outside the owner", () => {
  const result = check(table);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /framework|chooser|table|rule-frontend/iu);
  assert.match(result.suggestion, /rule-frontend|remove|link/iu);
});
