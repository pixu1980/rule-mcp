# Main process

The following sections cover the **Electron** desktop runtime within rule-toolchain-electron.

## File Tree Convention (Electron)

```
project/
├── electron/
│   ├── main.js              <- Main process entry (thin)
│   ├── preload.js           <- Context bridge (minimal)
│   ├── ipc/                 <- IPC handler modules
│   │   ├── index.js         <- Barrel
│   │   ├── _archive.js      <- Archive read/write handlers
│   │   ├── _pdf.js          <- PDF generation handlers
│   │   └── _config.js       <- Config handlers
│   ├── helpers/             <- Main-process utilities
│   │   ├── index.js
│   │   ├── _paths.js        <- Directory/path resolution
│   │   └── _venv.js         <- Python virtualenv bootstrap
│   └── __tests__/
│       ├── _archive.test.js
│       └── _pdf.test.js
├── src/
│   ├── index.html
│   └── components/...       <- rule-styleguide barrel structure
├── scripts/
│   ├── generate_pdf.py      <- Optional Python PDF generator
│   └── dev/
│       └── dev-server.js    <- Browser-mode dev server
└── package.json
```

## Main Process Patterns (Electron)

### Thin Entry Point

Keep `electron/main.js` focused on app lifecycle and window creation.
Delegate all IPC handlers to dedicated modules.

```js
// electron/main.js - thin entry point
const { app, BrowserWindow } = require("electron");
const { registerIpcHandlers } = require("./ipc/index.js");

app.whenReady().then(() => {
  createWindow();
  registerIpcHandlers();
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "..", "src", "index.html"));
}
```

### IPC Handler Modules

Separate handlers by domain. Each file returns an `ipcMain.handle()` registration function.

```js
// electron/ipc/_archive.js
const { ipcMain } = require("electron");
const { readArchive, writeArchive } = require("../helpers/_archive.js");

function registerArchiveHandlers() {
  ipcMain.handle("load-archive", () => readArchive());
  ipcMain.handle("save-quote", (_, quoteData) => {
    const arch = readArchive();
    const entry = buildEntry(quoteData, arch);
    arch.quotes.unshift(entry);
    writeArchive(arch);
    return { ok: true, entry };
  });
}

module.exports = { registerArchiveHandlers };
```

### Barrel for IPC

```js
// electron/ipc/index.js
const { registerArchiveHandlers } = require("./_archive.js");
const { registerPdfHandlers } = require("./_pdf.js");
const { registerConfigHandlers } = require("./_config.js");

function registerIpcHandlers() {
  registerArchiveHandlers();
  registerPdfHandlers();
  registerConfigHandlers();
}

module.exports = { registerIpcHandlers };
```

## Debugging Guide

| Task         | Technique                                                                |
| ------------ | ------------------------------------------------------------------------ |
| Main process | `electron --inspect=5858 .` -> Chrome DevTools -> Node.js icon           |
| Renderer     | Open DevTools with `win.webContents.openDevTools()`                      |
| Preload      | `console.log` statements appear in the renderer DevTools console         |
| IPC tracing  | Add `ipcMain` / `ipcRenderer` event listeners for `'before-input-event'` |
| Performance  | `electron --js-flags="--trace-gc"` for garbage collection logging        |

### DevTools Extensions

```js
const { BrowserWindow, session } = require("electron");
const devTools = path.join(os.homedir(), ".config/chromium/Default/Extensions/fmkadmapgofadopljbjfkapdkoienihi/");
session.defaultSession.loadExtension(devTools);
```

## Quick Reference

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  rule-toolchain-electron - Electron Toolchain                               │
│                                                                             │
│  Framework:  Electron                                                       │
│  UI layer:   Any rule-mcp-* framework skill                                 │
│  Packaging:  electron-builder (community) / Forge (official)                │
│  Update:     electron-updater                                               │
│  Signing:    macOS notarization + Windows Azure/OV certificate              │
│  CI/CD:      GitHub Actions matrix (macOS + Windows + Linux)                │
│  Crash:      Sentry for main + renderer processes                           │
│                                                                             │
│  electron/                                                                  │
│   ├── main.js           <- app lifecycle + createWindow                     │
│   ├── preload.js        <- contextBridge only                               │
│   ├── ipc/              <- domain handler modules                           │
│   └── helpers/          <- fs, path, venv utilities                         │
│                                                                             │
│  IPC pattern:                                                               │
│   preload: qt.fn = () => ipcRenderer.invoke('channel')                      │
│   main:    ipcMain.handle('channel', handler)                               │
│                                                                             │
│  Security: contextIsolation=true, nodeIntegration=false                     │
│  Styling:  rule-styleguide-css and rule-styleguide-html                     │
│  Build:    electron-builder, asar, multi-platform                           │
│  Signing chain: sign -> notarize -> silent auto-update (macOS)              │
│  Distribution: Web, GitHub Releases, App Stores, Homebrew                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Deep links (Electron)

```js
app.setAsDefaultProtocolClient("myapp");

app.on("open-url", (event, url) => {
  event.preventDefault();
  handleDeepLink(url); // e.g., myapp://open/setting/42
});
```
