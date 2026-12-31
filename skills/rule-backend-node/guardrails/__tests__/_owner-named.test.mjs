/** Red suite for node-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "node-owner-named");
assert.ok(rule, "rule not found: node-owner-named");
const check = (code, fileName = "skills/rule-backend-node/SKILL.md") => rule.check(code, { fileName });
test("node-owner-named rejects tests, containers and observability sections without an owner", () => {
  for (const code of [
    "### 4 - Ship the generators and the test suite\n\n- tests must cover the runner and registries\n",
    "## Observability and Containers\n\n- Add metrics and Dockerfiles\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("node-owner-named accepts named owners and skips other docs", () => {
  assert.equal(
    check(
      "### 4 - Ship the generators and the test suite\n\nTesting follows rule-devops-testing; images follow rule-devops-docker; observability follows rule-devops-observability.\n",
    ).pass,
    true,
  );
  assert.match(check("### 4 - Ship the test suite\n\nNo owner.\n", "README.md").note, /skip/i);
});
