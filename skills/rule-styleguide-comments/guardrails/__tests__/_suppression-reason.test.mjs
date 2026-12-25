/** Red suite for comment-suppression-reason: every suppression carries a reason on its line. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-comments")?.guardrails ?? []).find((entry) => entry.id === "comment-suppression-reason");
assert.ok(rule, "rule not found: comment-suppression-reason");

const check = (code, fileName = "src/widget.js") => rule.check(code, { fileName });

test("comment-suppression-reason passes suppressions with a reason on the same line", () => {
  for (const code of [
    "// eslint-disable-next-line no-console -- banner runs before the logger\nconsole.log('start');\n",
    "// @ts-expect-error -- the upstream type omits the field\nexport const x = value;\n",
    "/* stylelint-disable-next-line color-no-invalid-hex -- brand token */\n",
    "// rule-mcp-allow: ui-token-no-hardcoded -- legacy surface\n",
    "// biome-ignore lint/suspicious/noExplicitAny: upstream type\n",
  ]) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check("// eslint-disable-next-line no-console\n", "README.md").note, /skip/i);
});

test("comment-suppression-reason rejects a suppression with no reason", () => {
  for (const [code, expected] of [
    ["// eslint-disable-next-line no-console\nconsole.log('start');\n", /eslint-disable-next-line/u],
    ["// @ts-ignore\nexport const x = value;\n", /ts-ignore/u],
    ["// rule-mcp-allow: ui-token-no-hardcoded\n", /rule-mcp-allow|reason/u],
    ["/* stylelint-disable */\n", /stylelint-disable/u],
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});
