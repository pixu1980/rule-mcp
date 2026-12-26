/** Red suite for idb-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-indexed-db")?.guardrails ?? []).find((entry) => entry.id === "idb-owner-named");
assert.ok(rule, "rule not found: idb-owner-named");
const check = (code, fileName = "skills/rule-data-indexed-db/SKILL.md") => rule.check(code, { fileName });
test("idb-owner-named rejects persistence and worker sections without an owner", () => {
  for (const code of ["## Offline Sync Patterns\n\nQueue writes and retry when online.\n", "## Worker Usage\n\nRun bulk writes in a worker to keep the UI responsive.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("idb-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Offline Sync Patterns\n\nQueue writes under the inherited `transaction-safety` rule; worker offload is owned by rule-frontend-workers.\n").pass, true);
  assert.match(check("## Offline Sync Patterns\n\nNo owner.\n", "README.md").note, /skip/i);
});
