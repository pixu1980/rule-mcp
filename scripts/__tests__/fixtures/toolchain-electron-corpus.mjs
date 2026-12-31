/** Labeled pairs for the five rule-toolchain-electron guardrails. */

const SKILL = "rule-toolchain-electron";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const TOOLCHAIN_ELECTRON_CORPUS = [
  {
    rule: "electron-no-node-integration",
    skill: SKILL,
    label: "bad",
    fileName: "electron/main.js",
    why: "nodeIntegration is enabled in the renderer webPreferences",
    code: "const win = new BrowserWindow({ webPreferences: { nodeIntegration: true } });\n",
  },
  {
    rule: "electron-no-node-integration",
    skill: SKILL,
    label: "good",
    fileName: "electron/main.js",
    why: "nodeIntegration is off and contextIsolation stays on",
    code: "const win = new BrowserWindow({ webPreferences: { nodeIntegration: false, contextIsolation: true } });\n",
  },
  {
    rule: "electron-web-security-on",
    skill: SKILL,
    label: "bad",
    fileName: "electron/main.js",
    why: "webSecurity is disabled",
    code: "const win = new BrowserWindow({ webPreferences: { webSecurity: false } });\n",
  },
  {
    rule: "electron-web-security-on",
    skill: SKILL,
    label: "good",
    fileName: "electron/main.js",
    why: "webSecurity stays on with a strict CSP shell",
    code: "const win = new BrowserWindow({ webPreferences: { webSecurity: true } });\nconst csp = \"default-src 'self'\";\n",
  },
  {
    rule: "electron-preload-minimal",
    skill: SKILL,
    label: "bad",
    fileName: "electron/preload.js",
    why: "the preload exposes ipcRenderer wholesale to the page",
    code: 'contextBridge.exposeInMainWorld("api", ipcRenderer);\n',
  },
  {
    rule: "electron-preload-minimal",
    skill: SKILL,
    label: "good",
    fileName: "electron/preload.js",
    why: "the preload exposes one named channel function",
    code: 'contextBridge.exposeInMainWorld("api", { save: (data) => ipcRenderer.invoke("save", data) });\n',
  },
  {
    rule: "electron-update-signed",
    skill: SKILL,
    label: "bad",
    fileName: "electron/main.js",
    why: "the updater checks for updates without a signature verification marker",
    code: 'autoUpdater.setFeedURL({ url: "https://updates.example.com" });\nautoUpdater.checkForUpdates();\n',
  },
  {
    rule: "electron-update-signed",
    skill: SKILL,
    label: "good",
    fileName: "electron/main.js",
    why: "the updater verifies the update signature before applying it",
    code: 'autoUpdater.verifyUpdateCodeSignature = true;\nautoUpdater.setFeedURL({ url: "https://updates.example.com" });\nautoUpdater.checkForUpdates();\n',
  },
  {
    rule: "electron-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: "skills/rule-toolchain-electron/SKILL.md",
    why: "a packaging section delegates to another owner without naming a rule skill",
    code: "## Packaging\n\nPackaging is delegated to the release team.\n",
  },
  {
    rule: "electron-owner-named",
    skill: SKILL,
    label: "good",
    fileName: "skills/rule-toolchain-electron/SKILL.md",
    why: "a delegating packaging section names the owning skill",
    code: "## Packaging\n\nPackaging is delegated to rule-devops-release.\n",
  },
];
