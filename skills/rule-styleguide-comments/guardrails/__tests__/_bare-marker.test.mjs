/** Red suite for comment-no-bare-marker: pending markers name the issue that closes them. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-comments")?.guardrails ?? []).find((entry) => entry.id === "comment-no-bare-marker");
assert.ok(rule, "rule not found: comment-no-bare-marker");

const check = (code, fileName = "src/widget.js") => rule.check(code, { fileName });

test("comment-no-bare-marker passes tracked markers and ordinary prose", () => {
  for (const code of [
    "// TODO(#142): remove the legacy endpoint once the mobile client ships.\n",
    "// FIXME https://github.com/org/repo/issues/7\n",
    "// HACK(ADR 167): temporary form while the migration runs.\n",
    "// This is a normal explanation.\n",
  ]) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check("// TODO: clean this up\n", "README.md").note, /skip/i);
});

test("comment-no-bare-marker rejects a marker with no issue reference", () => {
  for (const code of ["// TODO: clean this up\n", "// FIXME missing coverage\n", "/*\n * TODO\n */\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /TODO|FIXME/u);
  }
});
