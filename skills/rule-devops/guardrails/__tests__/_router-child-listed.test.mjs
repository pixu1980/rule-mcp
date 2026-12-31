/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
const FILE_LIST = [
  "skills/rule-devops/SKILL.md",
  "skills/rule-devops-docker/SKILL.md",
  "skills/rule-devops-deploy-preview/SKILL.md",
  "skills/rule-devops-observability/SKILL.md",
  "skills/rule-devops-testing/SKILL.md",
];
const BAD = "## Available Skills\n\n| Skill | Domain |\n| --- | --- |\n| [docker](../rule-devops-docker/SKILL.md) | Containerization |\n";
const GOOD =
  "## Available Skills\n\n| Skill | Domain |\n| --- | --- |\n| [docker](../rule-devops-docker/SKILL.md) | Containerization |\n| [preview](../rule-devops-deploy-preview/SKILL.md) | Preview |\n| [observability](../rule-devops-observability/SKILL.md) | Reliability |\n| [testing](../rule-devops-testing/SKILL.md) | Quality |\n";
const check = (code, fileName = "skills/rule-devops/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
