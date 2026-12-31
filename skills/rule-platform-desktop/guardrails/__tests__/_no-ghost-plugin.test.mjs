/** Red suite for desktop-no-ghost-plugin: a plugin path resolves to a real skill or folder. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-desktop")?.guardrails ?? []).find((entry) => entry.id === "desktop-no-ghost-plugin");
assert.ok(rule, "rule not found: desktop-no-ghost-plugin");

const SKILL = "skills/rule-platform-desktop/SKILL.md";
const ELECTRON = "skills/rule-toolchain-electron/SKILL.md";
const check = (code, fileList = [SKILL]) => rule.check(code, { fileName: SKILL, fileList });

test("desktop-no-ghost-plugin passes real skills and unrelated paths", () => {
  assert.equal(check("| Electron | rule-toolchain-electron |\n", [SKILL, ELECTRON]).pass, true);
  assert.equal(check("Use rule-toolchain-electron for the runtime.\n", [SKILL, ELECTRON]).pass, true);
  assert.equal(check("See src/index.js for the entry point.\n").pass, true);
});

test("desktop-no-ghost-plugin rejects plugin paths with no matching skill or folder", () => {
  for (const code of ["| Electron | rule-platform-desktop/electron |\n", "Use rule-platform-desktop/neutralino for the runtime.\n", "| Tauri | rule-mcp-missing/plugin |\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /ghost|plugin|missing|rule-platform-desktop|rule-mcp-missing/iu);
    assert.match(result.suggestion, /real skill|directory|rule-toolchain|remove/iu);
  }
  assert.match(rule.check("rule-platform-desktop/electron\n", { fileName: SKILL }).note, /skip/i);
});
