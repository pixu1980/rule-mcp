/** Red suite for desktop-platform-matrix: the target matrix agrees with the framework table. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-desktop")?.guardrails ?? []).find((entry) => entry.id === "desktop-platform-matrix");
assert.ok(rule, "rule not found: desktop-platform-matrix");

const SKILL = "skills/rule-platform-desktop/SKILL.md";
const check = (code) => rule.check(code, { fileName: SKILL });
const table = (windows) =>
  `| Framework | Platforms |\n| --- | --- |\n| Electron | macOS, Windows, Linux |\n| Tauri | macOS, Windows, Linux |\n\n## Target matrix\n\n| Platform | Electron | Tauri |\n| --- | --- | --- |\n| macOS | yes | yes |\n| Windows | ${windows} | yes |\n| Linux | yes | yes |\n`;

test("desktop-platform-matrix passes an agreeing matrix", () => {
  assert.equal(check(table("yes")).pass, true);
  assert.equal(check("## Security\n\nKeep contextIsolation true.\n").pass, true);
});

test("desktop-platform-matrix rejects a matrix that disagrees with the framework table", () => {
  const result = check(table("no"));

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /matrix|drift|Windows|framework table/iu);
  assert.match(result.suggestion, /framework table|target matrix|update/iu);
});
