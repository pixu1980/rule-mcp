/** Red suite for workers-owner-named: delegating sections name an owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "workers-owner-named");
assert.ok(rule, "rule not found: workers-owner-named");

const check = (code, fileName = "skills/rule-frontend-workers/SKILL.md") => rule.check(code, { fileName });

test("workers-owner-named rejects a delegating section naming no owner", () => {
  const report = check("## See also\n\n- [Worker docs](https://developer.mozilla.org)\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner/i);
});

test("workers-owner-named accepts named owners and own core rules, and skips non-docs or other leaves", () => {
  assert.equal(check("## See also\n\n- [rule-platform-web](../rule-platform-web/SKILL.md)\n").pass, true);
  assert.equal(check("## Core rules\n\n1. **Diagnose before offloading.**\n").pass, true);
  assert.match(check("## See also\n\n- [docs](https://mdn.io)\n", "src/workers.js").note, /skip/i);
  assert.match(check("## See also\n\n- [docs](https://mdn.io)\n", "skills/rule-frontend-react/SKILL.md").note, /Workers leaf/i);
});
