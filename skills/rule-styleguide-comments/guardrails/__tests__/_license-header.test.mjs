/** Red suite for comment-license-header: per-file SPDX header or central LICENSE + REUSE.toml. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-comments")?.guardrails ?? []).find((entry) => entry.id === "comment-license-header");
assert.ok(rule, "rule not found: comment-license-header");

const check = (code, fileName = "src/widget.js", extra = {}) => rule.check(code, { fileName, ...extra });
const header = "// SPDX-FileCopyrightText: 2025-2026 pixu1980\n// SPDX-License-Identifier: MIT\n";

test("comment-license-header accepts a per-file header or the central LICENSE + REUSE.toml form", () => {
  assert.equal(check(`${header}export const a = 1;\n`).pass, true);
  assert.equal(check(`#!/usr/bin/env node\n${header}export const a = 1;\n`).pass, true);
  assert.equal(check("export const a = 1;\n", "src/widget.js", { fileList: ["LICENSE", "REUSE.toml", "src/widget.js"] }).pass, true);
  assert.match(check("export const a = 1;\n", "README.md").note, /skip/i);
});

test("comment-license-header rejects a source file with neither header nor central metadata", () => {
  for (const [code, extra] of [
    ["export const a = 1;\n", { fileList: ["src/widget.js"] }],
    ["// SPDX-FileCopyrightText: 2025-2026 pixu1980\nexport const a = 1;\n", { fileList: ["src/widget.js"] }],
    ["// SPDX-License-Identifier: MIT\nexport const a = 1;\n", { fileList: ["src/widget.js"] }],
  ]) {
    const report = check(code, "src/widget.js", extra);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /SPDX|license|header/u);
  }
});

test("comment-license-header skips when no file list can prove central metadata", () => {
  assert.match(check("export const a = 1;\n", "src/widget.js").note, /file list/i);
});
