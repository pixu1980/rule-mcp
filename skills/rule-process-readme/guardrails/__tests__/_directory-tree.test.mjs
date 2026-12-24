/** Red suite for readme-no-directory-tree: a README does not maintain a tree. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-readme")?.guardrails ?? []).find((entry) => entry.id === "readme-no-directory-tree");
assert.ok(rule, "rule not found: readme-no-directory-tree");

test("readme-no-directory-tree passes prose and skips other documents", () => {
  const good = "# Widget\n\nThe parser lives in `src/` and reads logs.\n";
  assert.equal(rule.check(good, { fileName: "README.md" }).pass, true);
  assert.match(rule.check("# Widget\n```text\nwidget/\n├── src/\n```\n", { fileName: "docs/guide.md" }).note, /skip/i);
});

test("readme-no-directory-tree rejects a hand-maintained tree", () => {
  const bad = "# Widget\n\n```text\nwidget/\n├── src/\n└── test/\n```\n";
  const report = rule.check(bad, { fileName: "README.md" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /directory tree|tree/i);
});
