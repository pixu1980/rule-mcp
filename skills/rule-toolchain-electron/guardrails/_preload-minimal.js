/** Guardrail `electron-preload-minimal`: the preload exposes named functions, not ipcRenderer. */

import { isJsFile } from "./_electron-source.js";

const EXPOSE = /\bexposeInMainWorld\s*\(\s*["'][^"']+["']\s*,\s*(?:ipcRenderer\b|require\s*\()/gu;
const WINDOW_ASSIGN = /\bwindow\.[A-Za-z_$][\w$]*\s*=\s*ipcRenderer\b/gu;

export const electronPreloadMinimal = {
  id: "electron-preload-minimal",
  label: "Preload exposes named functions, not ipcRenderer",
  description: "A preload that exposes ipcRenderer or a whole module lets the page call any channel or module. Expose one named function per channel through contextBridge.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const text = String(code);
    const matches = [...text.matchAll(EXPOSE), ...text.matchAll(WINDOW_ASSIGN)];
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map(() => "preload exposes ipcRenderer or a whole module to the page"),
      suggestion: "Expose one named function per channel through contextBridge.exposeInMainWorld and ipcRenderer.invoke.",
    };
  },
};
