# Native APIs

## Native API Patterns (Electron)

### File System (fs)

```js
const fs = require("fs");
const path = require("path");

function readArchive(filePath) {
  if (!fs.existsSync(filePath)) {
    const init = { next_number: 1, quotes: [] };
    fs.writeFileSync(filePath, JSON.stringify(init, null, 2));
    return init;
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}
```

### Child Process (spawning Python for PDF)

```js
const { spawn } = require("child_process");

function generatePDF(pythonCmd, scriptPath, dataPath, pdfPath) {
  return new Promise((resolve, reject) => {
    const proc = spawn(pythonCmd, [scriptPath, dataPath, pdfPath]);
    let stderr = "";
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    proc.on("close", (code) => {
      code === 0 ? resolve({ ok: true, pdf_path: pdfPath }) : reject(new Error(stderr.trim()));
    });
  });
}
```

### Shell (opening files)

```js
const { shell } = require("electron");

ipcMain.handle("open-file", (_, filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    shell.openPath(filePath);
    return { ok: true };
  }
  return { ok: false, error: "File not found" };
});
```

### Window Management

```js
// Preview window
ipcMain.handle("preview-pdf", (_, pdfPath) => {
  const preview = new BrowserWindow({
    width: 920,
    height: 1100,
    title: "PDF Preview",
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });
  preview.loadURL(`file://${pdfPath}`);
  return { ok: true };
});
```

## PDF Generation Integration (Electron)

### Python + ReportLab Pattern

```
project/
├── scripts/
│   └── generate_pdf.py    <- PDF generation script
├── requirements.txt       <- Python dependencies
├── .venv/                 <- Python virtualenv (auto-bootstrapped)
└── quotes/
    ├── archive.json       <- Quote archive
    ├── data/              <- Quote JSON files
    └── pdf/               <- Generated PDFs
```

## Crash Reporting

### Electron (Sentry)

```js
const Sentry = require("@sentry/electron");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

- Capture both main and renderer process crashes
- Include system info (OS, Electron version, GPU) for debugging
- Set user context for identifying recurring issues per installation
