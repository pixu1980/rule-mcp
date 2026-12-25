/** Red suite for desktop-no-stale-skill-id: every rule-mcp skill id names an existing skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-desktop")?.guardrails ?? []).find((entry) => entry.id === "desktop-no-stale-skill-id");
assert.ok(rule, "rule not found: desktop-no-stale-skill-id");

const SKILL = "skills/rule-platform-desktop/SKILL.md";
const ELECTRON = "skills/rule-toolchain-electron/SKILL.md";
const check = (code, fileList = [SKILL]) => rule.check(code, { fileName: SKILL, fileList });

test("desktop-no-stale-skill-id passes ids that have a skill directory", () => {
  assert.equal(check("Use rule-toolchain-electron for the runtime.\n", [SKILL, ELECTRON]).pass, true);
  assert.equal(check("See [desktop](SKILL.md) for the umbrella.\n").pass, true);
  assert.equal(check("Run /rule-handoff with rule-mcp-allow and rule-id.\n").pass, true, "commands, markers and placeholders are not skill ids");
});

test("desktop-no-stale-skill-id rejects an id with no skill directory", () => {
  const result = check("Use rule-toolchain-missing for the runtime.\n");

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /stale|rule-toolchain-missing|missing|skill/iu);
  assert.match(result.suggestion, /existing skill|rename|remove/iu);
  assert.match(rule.check("Use rule-toolchain-missing.\n", { fileName: SKILL, fileList: undefined }).note, /skip/i);
});
