/** Red suite for comment-deprecated-successor: deprecated exports name their successor. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-comments")?.guardrails ?? []).find((entry) => entry.id === "comment-deprecated-successor");
assert.ok(rule, "rule not found: comment-deprecated-successor");

const check = (code, fileName = "src/widget.js") => rule.check(code, { fileName });

test("comment-deprecated-successor passes a deprecation that names its successor", () => {
  for (const code of [
    "/** @deprecated Use {@link renderPanel} instead. */\nexport function renderCard() {}\n",
    "/** @deprecated Use renderPanel instead. */\nexport function renderCard() {}\n",
    "/**\n * @deprecated Use `renderPanel` instead.\n */\nexport function renderCard() {}\n",
    "/** @deprecated\n * @see renderPanel\n */\nexport function renderCard() {}\n",
  ]) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check("/** @deprecated */\n", "README.md").note, /skip/i);
});

test("comment-deprecated-successor rejects a deprecation with no successor", () => {
  for (const code of ["/** @deprecated */\nexport function renderCard() {}\n", "/** @deprecated since 1.0 */\nexport function renderCard() {}\n", "// @deprecated\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /deprecated|successor/u);
  }
});
