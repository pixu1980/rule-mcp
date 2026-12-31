/** Red suite for tauri-update-signed: the updater verifies a public key or signature. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-tauri")?.guardrails ?? []).find((entry) => entry.id === "tauri-update-signed");
assert.ok(rule, "rule not found: tauri-update-signed");

const check = (code, fileName = "src-tauri/tauri.conf.json") => rule.check(code, { fileName });

test("tauri-update-signed rejects an updater without a public key or signature", () => {
  const code = '{"plugins": {"updater": {"endpoints": ["https://updates.example.com/{{target}}"]}}}\n';
  const report = check(code);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /signature|public key/i);
});

test("tauri-update-signed accepts a configured key and skips unrelated files", () => {
  assert.equal(check('{"plugins": {"updater": {"endpoints": ["https://updates.example.com"], "pubkey": "key"}}}\n').pass, true);
  assert.equal(check("export default { plugins: { updater: { verifySignature: true } } };\n", "src-tauri/src/updater.js").pass, true);
  assert.match(check('{"plugins": {"updater": {"endpoints": []}}}\n', "README.md").note, /skip/i);
});
