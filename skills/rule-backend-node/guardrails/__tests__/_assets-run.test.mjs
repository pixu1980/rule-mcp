/** Red suite for node-assets-run: template scripts have a test or dry run. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "node-assets-run");
assert.ok(rule, "rule not found: node-assets-run");
const fileName = "skills/rule-backend-node/SKILL.md";
const asset = "skills/rule-backend-node/assets/templates/scripts/create-tool.ts";
test("node-assets-run rejects template scripts with no test or dry run", () => {
  const report = rule.check("## Scripts\n\n- assets/templates/scripts/create-tool.ts\n", { fileName, fileList: [fileName, asset] });
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /test|dry run|script|run/i);
});
test("node-assets-run accepts a test exercising the script and skips docs", () => {
  assert.equal(
    rule.check("## Scripts\n\n- assets/templates/scripts/create-tool.ts\n", {
      fileName,
      fileList: [fileName, asset, "skills/rule-backend-node/guardrails/__tests__/_create-tool.test.mjs"],
    }).pass,
    true,
  );
  assert.match(rule.check("no assets", { fileName: "README.md" }).note, /skip/i);
});
