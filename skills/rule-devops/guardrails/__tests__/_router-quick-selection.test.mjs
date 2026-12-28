/** Red suite for router-quick-selection: Quick Selection lines and table rows agree. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops")?.guardrails ?? []).find((entry) => entry.id === "router-quick-selection");
assert.ok(rule, "rule not found: router-quick-selection");
const FILE_LIST = [
  "skills/rule-devops/SKILL.md",
  "skills/rule-devops-docker/SKILL.md",
  "skills/rule-devops-deploy-preview/SKILL.md",
  "skills/rule-devops-observability/SKILL.md",
  "skills/rule-devops-testing/SKILL.md",
];
const BAD =
  "## Available Skills\n\n| Skill | Domain |\n| --- | --- |\n| [docker](../rule-devops-docker/SKILL.md) | Containerization |\n\n## Quick Selection Guide\n\n- docker -> rule-devops-docker\n- preview -> rule-devops-deploy-preview\n";
const GOOD =
  "## Available Skills\n\n| Skill | Domain |\n| --- | --- |\n| [docker](../rule-devops-docker/SKILL.md) | Containerization |\n| [preview](../rule-devops-deploy-preview/SKILL.md) | Preview |\n\n## Quick Selection Guide\n\n- docker -> rule-devops-docker\n- preview -> rule-devops-deploy-preview\n";
const check = (code, fileName = "skills/rule-devops/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-quick-selection rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Quick Selection|reach|row|line/i);
});
test("router-quick-selection accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
