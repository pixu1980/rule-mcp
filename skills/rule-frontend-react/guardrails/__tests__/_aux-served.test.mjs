/** Red suite for react-aux-served: companion files and examples are served or declared. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-react")?.guardrails ?? []).find((entry) => entry.id === "react-aux-served");
assert.ok(rule, "rule not found: react-aux-served");

const fileName = "skills/rule-frontend-react/SKILL.md";
const check = (code, fileList) => rule.check(code, { fileName, fileList });

test("react-aux-served rejects unserved companion files and examples", () => {
  const report = check("## Tools\n\nNo file named.\n", [
    fileName,
    "skills/rule-frontend-react/checklists/react-performance-pr-checklist.md",
    "skills/rule-frontend-react/examples/performance/01-render.md",
  ]);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /checklists|examples/);
});

test("react-aux-served accepts served or declared files and skips without a file list", () => {
  assert.equal(check("## Tools\n\nSee references/review.md.\n", [fileName, "skills/rule-frontend-react/references/review.md"]).pass, true);
  assert.equal(
    check("## Tools\n\nSee checklists/react-performance-pr-checklist.md.\n", [fileName, "skills/rule-frontend-react/checklists/react-performance-pr-checklist.md"]).pass,
    true,
  );
  assert.match(rule.check("## Tools\n", { fileName }).note, /file list/i);
});
