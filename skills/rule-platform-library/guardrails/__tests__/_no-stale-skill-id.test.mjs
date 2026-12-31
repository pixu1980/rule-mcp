/** Red suite for library-no-stale-skill-id: every skill id names an existing skill directory. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-library")?.guardrails ?? []).find((entry) => entry.id === "library-no-stale-skill-id");
assert.ok(rule, "rule not found: library-no-stale-skill-id");

const LIB = "skills/rule-platform-library/SKILL.md";
const RELEASE = "skills/rule-process-npm-release/SKILL.md";
const check = (code, fileList = [LIB, RELEASE]) => rule.check(code, { fileName: LIB, fileList });

test("library-no-stale-skill-id passes existing ids and non-skill tokens", () => {
  assert.equal(check("Use rule-process-npm-release for release.\n").pass, true);
  assert.equal(check("Run /rule-handoff with rule-mcp-allow and rule-id.\n").pass, true);
});

test("library-no-stale-skill-id rejects an id with no skill directory", () => {
  const result = check("Use rule-process-missing for release.\n", [LIB]);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /stale|rule-process-missing|missing|skill/iu);
  assert.match(result.suggestion, /existing skill|rename|remove/iu);
  assert.match(rule.check("Use rule-process-missing.\n", { fileName: LIB }).note, /skip/i);
});
