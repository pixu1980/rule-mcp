/** Red suite for tauri-command-allowlisted: every Rust command has an allowlist entry. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-tauri")?.guardrails ?? []).find((entry) => entry.id === "tauri-command-allowlisted");
assert.ok(rule, "rule not found: tauri-command-allowlisted");

const check = (code, fileName = "src-tauri/src/lib.rs") => rule.check(code, { fileName });

test("tauri-command-allowlisted rejects a command with no allowlist entry", () => {
  const report = check("#[tauri::command]\nfn delete_file(path: String) {}\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /delete_file|allowlist/i);
});

test("tauri-command-allowlisted accepts explicit entries and skips non-Rust files", () => {
  assert.equal(check('#[tauri::command]\nfn delete_file(path: String) {}\nconst PERMISSIONS: &[&str] = &["allow-delete-file"];\n').pass, true);
  assert.equal(check("#[tauri::command]\nfn save(path: String) {}\n// allowlist: save\n").pass, true);
  assert.match(check("#[tauri::command]\nfn save() {}\n", "README.md").note, /skip/i);
});
