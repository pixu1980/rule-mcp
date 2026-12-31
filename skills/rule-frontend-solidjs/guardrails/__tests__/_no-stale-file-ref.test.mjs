/** Red suite for solidjs-no-stale-file-ref: referenced files exist in the tree. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-solidjs")?.guardrails ?? []).find((entry) => entry.id === "solidjs-no-stale-file-ref");
assert.ok(rule, "rule not found: solidjs-no-stale-file-ref");

const fileName = "skills/rule-frontend-solidjs/SKILL.md";
const check = (code, fileList) => rule.check(code, { fileName, fileList });

test("solidjs-no-stale-file-ref rejects a linked file and bare reference that do not exist", () => {
  const link = check("See [comments](../rule-styleguide/comments.md).\n", [fileName]);
  assert.equal(link.pass, false);
  assert.match(link.detail.join(" "), /comments\.md/);
  const bare = check("See rule-styleguide -> css.md.\n", [fileName]);
  assert.equal(bare.pass, false);
  assert.match(bare.detail.join(" "), /css\.md/);
});

test("solidjs-no-stale-file-ref accepts a resolvable link and skips without a file list", () => {
  assert.equal(check("See [comments](../rule-styleguide-comments/SKILL.md).\n", [fileName, "skills/rule-styleguide-comments/SKILL.md"]).pass, true);
  assert.match(rule.check("See x.md.\n", { fileName }).note, /file list/i);
});
