# Packaging

## Electron Forge vs electron-builder

| Criterion       | Electron Forge                   | electron-builder                     |
| --------------- | -------------------------------- | ------------------------------------ |
| Maintainer      | Electron project (official)      | Community                            |
| Support model   | Official Electron support        | Community-maintained                 |
| Downloads       | Lower                            | ~2-3M weekly                         |
| Auto-updater    | External (`update-electron-app`) | Built-in (`electron-updater`)        |
| Config location | `forge.config.js`                | `package.json` -> `build` key        |
| Current stable  | v7.x (2026)                      | v26.15.x (2026)                      |
| Next major      | -                                | v27 alpha (ESM-native, Node >=22.12) |

**Decision rule**: Pick **Electron Forge** for official support and all-in-one pipeline. Pick **electron-builder** for the most mature built-in auto-updater and widest community footprint. Both produce signed, updatable installers for all platforms.

> ⚠️ If you do NOT use Electron Forge, other tools are maintained by community members and do NOT come with official support from the Electron project.

---

## Packaging with electron-builder (Electron)

electron-builder produces native installers from a single `build` block in `package.json`.

### Package.json Skeleton (Production-Ready)

```json
{
  "main": "electron/main.js",
  "build": {
    "appId": "com.example.app",
    "productName": "MyApp",
    "asar": true,
    "directories": { "output": "release" },
    "files": ["electron/**/*", "src/**/*", "assets/**/*", "scripts/**/*", "requirements.txt", "package.json"],
    "mac": {
      "category": "public.app-category.productivity",
      "target": ["dmg", "zip"],
      "hardenedRuntime": true,
      "notarize": true
    },
    "win": {
      "target": ["nsis"]
    },
    "linux": {
      "target": ["AppImage", "deb", "rpm"],
      "category": "Utility"
    },
    "publish": [{ "provider": "github" }]
  },
  "scripts": {
    "dev": "electron .",
    "build": "electron-builder",
    "dist": "electron-builder --publish never"
  }
}
```

### Platform Target Reference

| Platform | Targets                                     | When to use                                                                                                    |
| -------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| macOS    | `dmg`, `pkg`, `zip`                         | DMG = standard drag-to-Applications; PKG = enterprise scripts; **zip = REQUIRED for Squirrel.Mac auto-update** |
| Windows  | `nsis`, `msi`, `portable`                   | NSIS = customizable wizard + uninstaller; MSI = GPO/Intune deployment; portable = no install                   |
| Linux    | `AppImage`, `deb`, `rpm`, `snap`, `flatpak` | AppImage = single executable; deb/rpm = apt/dnf integration; Snap/Flatpak = store distribution                 |

> ⚠️ The `zip` target on macOS is NOT optional if you auto-update: without it, `latest-mac.yml` cannot be created, which causes an `autoUpdater` error. The default macOS target is `dmg+zip`, so there is usually no need to specify it explicitly.

### Build Command

```bash
npx electron-builder --mac --win --linux
```

> ⚠️ You can only fully build a given platform's signed installers on (or for) that platform - which is why CI matters.

### CSP for Electron

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'" />
```
