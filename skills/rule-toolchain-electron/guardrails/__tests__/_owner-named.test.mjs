/** Red suite for electron-owner-named: delegating packaging, signing or CI names its owner. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-electron")?.guardrails ?? []).find((entry) => entry.id === "electron-owner-named");
assert.ok(rule, "rule not found: electron-owner-named");

const check = (code, fileName = "skills/rule-toolchain-electron/SKILL.md") => rule.check(code, { fileName });

test("electron-owner-named rejects a delegated packaging, signing or CI section naming no owner", () => {
  for (const code of [
    "## Packaging\n\nPackaging is delegated to the release team.\n",
    "## Signing\n\nSigning belongs to our platform group.\n",
    "## CI\n\nThe release workflow is handled by operations.\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner/i);
  }
});

test("electron-owner-named accepts named owners, self-contained sections and skips non-docs", () => {
  assert.equal(check("## Packaging\n\nPackaging is delegated to rule-devops-release.\n").pass, true);
  assert.equal(check("## Packaging\n\nUse Electron Forge or electron-builder.\n").pass, true);
  assert.match(check("## Packaging\n\nDelegated.\n", "electron/main.js").note, /skip/i);
});
