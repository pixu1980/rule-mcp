/** Red suite for meta-router-linked: every meta leaf links rule-meta. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta-remix")?.guardrails ?? []).find((entry) => entry.id === "meta-router-linked");
assert.ok(rule, "rule not found: meta-router-linked");

const REMIX = "skills/rule-meta-remix/SKILL.md";
const check = (code) => rule.check(code, { fileName: REMIX });

test("meta-router-linked passes a leaf that links the meta dispatcher", () => {
  assert.equal(check("## See also\n\n- [rule-meta](../rule-meta/SKILL.md) - meta-framework index\n").pass, true);
});

test("meta-router-linked rejects a leaf without the rule-meta link", () => {
  const result = check("## See also\n\n- [rule-frontend](../rule-frontend/SKILL.md) - UI frameworks\n");

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /rule-meta|router|link/iu);
  assert.match(result.suggestion, /rule-meta|link the dispatcher/iu);
});
