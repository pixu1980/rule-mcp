# Signing and distribution

## Code Signing & Notarization

### The Dependency Chain

```
Code Signing -> Notarization -> Working Silent Auto-Update
     ❌              ❌              ❌
  Skip signing and the entire downstream chain collapses.
```

> 🔴 An unsigned macOS app can **notify** about an update but **cannot silently install it**. Signing is non-negotiable for auto-update.

### macOS: Sign, then Notarize

**Prerequisites**: Apple Developer Program membership (99 USD/year; notarization is included at no extra cost). Notarization has been mandatory for Developer-ID apps distributed outside the Mac App Store since macOS 10.15 Catalina.

**electron-builder config** (set in `package.json` -> `build.mac`):

```json
"mac": {
  "hardenedRuntime": true,
  "notarize": true,
  "entitlements": "build/entitlements.mac.plist",
  "entitlementsInherit": "build/entitlements.mac.plist"
}
```

**entitlements.mac.plist**:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>com.apple.security.cs.allow-jit</key>
  <true/>
  <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
  <true/>
  <key>com.apple.security.cs.allow-dyld-environment-variables</key>
  <true/>
</dict>
</plist>
```

**Environment variables** (supply at build time - NEVER in the repo):

```bash
# macOS signing certificate (base64-encoded .p12) and its password
export CSC_LINK="$(base64 -i developer-id.p12)"
export CSC_KEY_PASSWORD="••••••"

# Notarization credentials (App Store Connect API or Apple ID app-specific password)
export APPLE_ID="you@example.com"
export APPLE_APP_SPECIFIC_PASSWORD="${APPLE_APP_SPECIFIC_PASSWORD:?set in CI}"
export APPLE_TEAM_ID="XXXXXXXXXX"
```

### Windows: The 2024 SmartScreen Reality

**Key changes every team must know**:

1. **EV certificates no longer bypass SmartScreen** (2024 change). Years ago, EV-signed files got positive SmartScreen reputation by default. That behavior no longer exists. EV and OV certificates now build reputation equally.

2. **Hardware token requirement** (June 2023). Code-signing private keys must be stored on certified hardware (USB token or HSM). This breaks headless CI for traditional OV/EV certificates.

**Decision order for 2026**:

| Priority | Option                                             | Cost           | CI-friendly  | Notes                                                                                 |
| -------- | -------------------------------------------------- | -------------- | ------------ | ------------------------------------------------------------------------------------- |
| 1️⃣       | **Azure Artifact Signing**                         | ~$10/month     | ✅ Native    | USA, Canada, EU, UK (orgs); USA, Canada (individuals)                                 |
| 2️⃣       | **OV certificate** (DigiCert, Sectigo, GlobalSign) | ~$200-300/year | ❌ USB token | Fallback if outside Azure regions                                                     |
| 3️⃣       | **Keep existing EV cert** until expiry             | ~$300-400/year | ❌ USB token | Still valid if already owned - don't buy new                                          |
| 🆓       | **Microsoft Store** (MSIX)                         | Free           | ✅           | Microsoft re-signs automatically -> **no SmartScreen warning, no certificate needed** |

**Azure Artifact Signing env vars**:

```bash
export AZURE_TENANT_ID="..."
export AZURE_CLIENT_ID="..."
export AZURE_CLIENT_SECRET="..."
```

**Traditional certificate env vars**:

```bash
export CSC_LINK="$(base64 -i cert.pfx)"
export CSC_KEY_PASSWORD="••••••"
```

### Signed vs Unsigned - Quick Reference

|                        | Signed + Notarized                          | Unsigned                                                       |
| ---------------------- | ------------------------------------------- | -------------------------------------------------------------- |
| macOS first launch     | Clean, Gatekeeper passes                    | "Unidentified developer" block; right-click -> Open workaround |
| Windows first download | SmartScreen warning until reputation builds | SmartScreen warning, no reputation inheritance                 |
| macOS auto-update      | ✅ Works silently                           | ❌ Can notify only - cannot replace binary                     |
| Mac App Store eligible | ✅ Yes                                      | ❌ No                                                          |

> Unsigned builds are acceptable for a developer audience comfortable with override steps. For non-technical users - and for any app that auto-updates on macOS - signing is non-negotiable.

## Distribution Channels

Choose by audience reach and how much control/revenue you keep.

| Channel              | Cost                           | Signing required           | Auto-update                 | Best for                            |
| -------------------- | ------------------------------ | -------------------------- | --------------------------- | ----------------------------------- |
| **Your own website** | Hosting only                   | Optional (but recommended) | ✅ via GitHub Releases / S3 | Full control, direct distribution   |
| **GitHub Releases**  | Free                           | Optional                   | ✅ Native electron-updater  | Path of least resistance            |
| **Mac App Store**    | 30% commission (15% under $1M) | ✅ Mandatory               | ❌ (Store handles updates)  | Discovery + trust                   |
| **Microsoft Store**  | 15-30% commission              | ❌ (Microsoft re-signs)    | ❌ (Store handles updates)  | **No SmartScreen, no cert needed**  |
| **Homebrew Cask**    | Free                           | Optional                   | ✅ App-hosted               | Developer audience (`brew install`) |

### Mac App Store Notes

- Requires sandboxing and App Review
- Apple's standard 30% commission, reduced to 15% under the App Store Small Business Program (under $1M USD annual proceeds)
- Disables electron-updater (Store manages updates)

### Microsoft Store - The SmartScreen Hack

Publishing an MSIX package through the Microsoft Store means **Microsoft re-signs your package automatically**. Users never see a SmartScreen warning and you never need to purchase or renew a certificate. The trade-off: store submission, review, and packaging as MSIX rather than distributing a standalone NSIS/MSI installer.

### Homebrew Cask

Free, developer-friendly macOS distribution via a pull request to the [homebrew-cask](https://github.com/Homebrew/homebrew-cask) repo. Ideal for reaching technical users with `brew install myapp`.
