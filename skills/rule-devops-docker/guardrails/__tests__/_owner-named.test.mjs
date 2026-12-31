/** Red suite for docker-owner-named: delegating sections name an owner skill. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-docker")?.guardrails ?? []).find((entry) => entry.id === "docker-owner-named");
assert.ok(rule, "rule not found: docker-owner-named");
const check = (code, fileName = "skills/rule-devops-docker/SKILL.md") => rule.check(code, { fileName });
test("docker-owner-named rejects a delegating section naming no owner", () => {
  const report = check("## See also\n\n- [Docker docs](https://docs.docker.com)\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner/i);
});
test("docker-owner-named accepts named owners and skips non-docs or other leaves", () => {
  assert.equal(check("## See also\n\n- [rule-devops-observability](../rule-devops-observability/SKILL.md)\n").pass, true);
  assert.match(check("## See also\n\n- [docs](https://docs.docker.com)\n", "README.md").note, /skip/i);
  assert.match(check("## See also\n\n- [docs](https://docs.docker.com)\n", "skills/rule-devops-testing/SKILL.md").note, /Docker leaf/i);
});
