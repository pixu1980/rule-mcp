/** Red suite for electron-preload-minimal: the preload exposes named functions, not ipcRenderer. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-electron")?.guardrails ?? []).find((entry) => entry.id === "electron-preload-minimal");
assert.ok(rule, "rule not found: electron-preload-minimal");

const check = (code, fileName = "electron/preload.js") => rule.check(code, { fileName });

test("electron-preload-minimal rejects exposing ipcRenderer or a whole module", () => {
  for (const code of [
    'contextBridge.exposeInMainWorld("api", ipcRenderer);\n',
    'contextBridge.exposeInMainWorld("api", require("./secret.js"));\n',
    "window.electron = ipcRenderer;\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /ipcRenderer|module|expose/i);
  }
});

test("electron-preload-minimal accepts a named channel bridge and skips non-JS files", () => {
  const good = 'contextBridge.exposeInMainWorld("api", { save: (data) => ipcRenderer.invoke("save", data) });\n';
  assert.equal(check(good).pass, true);
  assert.match(check('contextBridge.exposeInMainWorld("api", ipcRenderer);\n', "docs/preload.md").note, /skip/i);
});
