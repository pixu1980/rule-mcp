/** Red suite for node-assets-served: template scripts are reachable and declared. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "node-assets-served");
assert.ok(rule, "rule not found: node-assets-served");
const asset = "skills/rule-backend-node/assets/templates/scripts/create-tool.ts";
const fileName = "skills/rule-backend-node/SKILL.md";
const check = (code, fileList = [fileName, asset]) => rule.check(code, { fileName, fileList });
test("node-assets-served rejects undeclared unserved template scripts", () => {
  const report = check("## Scripts\n\n- create-tool.ts\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /unserved|declare|template|assets/i);
});
test("node-assets-served accepts a path declaration or served reference and skips docs", () => {
  assert.equal(check("## Scripts\n\n- [assets/templates/scripts/create-tool.ts](assets/templates/scripts/create-tool.ts)\n").pass, true);
  assert.equal(check("## Scripts\n\nSee the tool generator.\n", [fileName, "skills/rule-backend-node/references/templates/scripts/create-tool.ts"]).pass, true);
  assert.match(rule.check("no assets", { fileName: "README.md" }).note, /skip/i);
});
