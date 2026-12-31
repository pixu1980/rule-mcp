/** Red suite for workers-aux-served: companion files and examples are served or declared. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "workers-aux-served");
assert.ok(rule, "rule not found: workers-aux-served");

const fileName = "skills/rule-frontend-workers/SKILL.md";
const check = (code, fileList) => rule.check(code, { fileName, fileList });

test("workers-aux-served rejects unserved patterns.md and example files", () => {
  const report = check("## Tools\n\nNo file named.\n", [fileName, "skills/rule-frontend-workers/patterns.md", "skills/rule-frontend-workers/examples/src/workers/index.js"]);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /patterns\.md|examples/);
});

test("workers-aux-served accepts served or declared files and skips without a file list", () => {
  assert.equal(check("## Tools\n\nSee references/patterns.md.\n", [fileName, "skills/rule-frontend-workers/references/patterns.md"]).pass, true);
  assert.equal(check("## Tools\n\nRead patterns.md.\n", [fileName, "skills/rule-frontend-workers/patterns.md"]).pass, true);
  assert.match(rule.check("## Tools\n", { fileName }).note, /file list/i);
});
