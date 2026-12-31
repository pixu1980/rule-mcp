# Preload and renderer mocking

## Preload / Context Bridge (Electron)

Always use `contextBridge` + `ipcRenderer.invoke`. Never enable `nodeIntegration`.

```js
// electron/preload.js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("qt", {
  loadArchive: () => ipcRenderer.invoke("load-archive"),
  loadConfig: () => ipcRenderer.invoke("load-config"),
  saveQuote: (data) => ipcRenderer.invoke("save-quote", data),
  generatePDF: (data) => ipcRenderer.invoke("generate-pdf", data),
  previewPDF: (path) => ipcRenderer.invoke("preview-pdf", path),
});
```

### Preload Rules

- **Never expose `ipcRenderer.on`** to the renderer - use `invoke` for request/response.
- **Never expose `nodeRequire`** or `process` - use `contextBridge` only.
- **Keep preload minimal** - one function per IPC channel.
- **Name channels with kebab-case** - `"load-archive"`, `"save-quote"`, `"generate-pdf"`.

## Renderer Mocking (Browser Dev Mode for Electron)

Always provide a fallback mock so the app works in browser mode during development.

```js
// In the renderer entry point:
if (typeof qt === "undefined") {
  window.qt = {
    loadArchive: async () => ({ next_number: 1, quotes: [] }),
    loadConfig: async () => ({ brand: "QuoteTool" }),
    saveQuote: async (data) => ({ ok: true, entry: { number: "001" } }),
    generatePDF: async () => {
      throw new Error("PDF only in Electron");
    },
  };
}
```
