/** Red suite for meta-no-stale-file-ref: referenced files must exist in the tree. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta-remix")?.guardrails ?? []).find((entry) => entry.id === "meta-no-stale-file-ref");
assert.ok(rule, "rule not found: meta-no-stale-file-ref");

const REMIX = "skills/rule-meta-remix/SKILL.md";
const COMMENTS = "skills/rule-styleguide-comments/SKILL.md";
const check = (code, fileList = [REMIX]) => rule.check(code, { fileName: REMIX, fileList });

test("meta-no-stale-file-ref passes existing targets and external URLs", () => {
  assert.equal(check("See [comments](../rule-styleguide-comments/SKILL.md) for comment policy.\n", [REMIX, COMMENTS]).pass, true);
  assert.equal(check("See [docs](https://example.com/guide.md).\n").pass, true);
  assert.match(rule.check("See [old](../rule-styleguide/comments.md).\n", { fileName: REMIX }).note, /skip/i);
});

test("meta-no-stale-file-ref rejects a linked file that does not exist", () => {
  const result = check("See [comments](../rule-styleguide/comments.md) for comment policy.\n");

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /file|missing|comments\.md|stale/iu);
  assert.match(result.suggestion, /existing file|fix|skill/iu);
});
