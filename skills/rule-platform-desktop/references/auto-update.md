# Auto-update

## Auto-Update Patterns

### The Dependency Chain (Critical)

> 🔴 **macOS rule**: Your application MUST be signed for automatic updates to work - this is a requirement of **Squirrel.Mac**. Code signing -> notarization -> working silent updates is one unbreakable chain.

| Scenario           | macOS behavior                                              |
| ------------------ | ----------------------------------------------------------- |
| Signed + notarized | Silent install works                                        |
| Unsigned           | Can notify user about update, but CANNOT replace the binary |

### Electron (electron-updater)

`electron-updater` is electron-builder's companion. It supports GitHub Releases, Amazon S3, DigitalOcean Spaces, Keygen, and generic HTTP(S) servers.

```js
// electron/main.js - minimal two-liner
const { autoUpdater } = require("electron-updater");

app.whenReady().then(() => {
  createWindow();
  autoUpdater.checkForUpdatesAndNotify();
});
```

> Do NOT call `setFeedURL` - electron-builder automatically creates an internal `app-update.yml` file on build.

With progress reporting:

```js
// electron/main.js
const { autoUpdater } = require("electron-updater");

app.whenReady().then(() => {
  createWindow();
  autoUpdater.checkForUpdatesAndNotify();

  autoUpdater.on("download-progress", (progress) => {
    mainWin.webContents.send("update-progress", progress.percent);
  });

  autoUpdater.on("update-downloaded", () => {
    mainWin.webContents.send("update-ready");
  });
});
```

Where you host releases is set by the `publish` block in your build config:

```json
"publish": [{
  "provider": "github",
  "owner": "myorg",
  "repo": "myapp"
}]
```

This means: push a tag -> CI uploads artifacts to GitHub Release -> updater finds them automatically.

### Tauri (built-in updater)

```toml
# tauri.conf.json > plugins > updater
{
  "plugins": {
    "updater": {
      "endpoints": ["https://releases.myapp.com/{{target}}/{{current_version}}"],
      "pubkey": "..."
    }
  }
}
```
