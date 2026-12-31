/** Red suite for workers-no-stale-skill-id: skill ids name existing directories. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "workers-no-stale-skill-id");
assert.ok(rule, "rule not found: workers-no-stale-skill-id");

const fileName = "skills/rule-frontend-workers/SKILL.md";
const check = (code, fileList = [fileName, "skills/rule-frontend-workers/SKILL.md", "skills/rule-platform-web/SKILL.md"]) => rule.check(code, { fileName, fileList });

test("workers-no-stale-skill-id rejects an id with no directory", () => {
  const report = check("Use rule-frontend-missing for the worker page.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-frontend-missing/);
});

test("workers-no-stale-skill-id accepts existing ids, is catalog-wide and skips without list", () => {
  assert.equal(check("Use rule-platform-web and rule-mcp.\n").pass, true);
  assert.match(rule.check("rule-frontend-missing", { fileName }).note, /file list/i);
  assert.match(
    rule.check("Use rule-frontend-missing.\n", { fileName: "skills/rule-frontend-react/SKILL.md", fileList: ["skills/rule-frontend-react/SKILL.md"] }).detail.join(" "),
    /rule-frontend-missing/,
  );
});
