---
name: rule-toolchain-tauri
description: >-
  Use when building desktop applications with Tauri. Covers Rust commands, frontend invocation, tauri.conf.json, the built-in updater, deep links and the migration note from Electron.
tags:
  - "tauri"
  - "rust"
  - "desktop"
  - "toolchain"
  - "runtime"
frameworks: [tauri, desktop]
guardrails:
  - tauri-command-allowlisted
  - tauri-csp-configured
  - tauri-update-signed
  - tauri-owner-named
---

# rule-toolchain-tauri - Tauri Desktop Runtime

## Overview

Tauri pairs a system webview renderer with a Rust backend. This skill owns the
Tauri runtime contract; the desktop umbrella for choosing a runtime is
[rule-platform-desktop](../rule-platform-desktop/SKILL.md), and the sibling
runtime is [rule-toolchain-electron](../rule-toolchain-electron/SKILL.md).

## Rust commands

Commands are annotated with `#[tauri::command]` and registered in the
`invoke_handler` list. Validate inputs in Rust and keep command signatures
small. The renderer calls them through `@tauri-apps/api/core` `invoke`.

Full patterns: [tauri.md](references/tauri.md).

## Configuration

`src-tauri/tauri.conf.json` carries `build` commands, `frontendDist`, `devUrl`
and `bundle` metadata such as identifier and icons. Keep the identifier stable
and commit the generated config changes with the app.

Full patterns: [tauri.md](references/tauri.md).

## Updater

The built-in updater configures a `plugins.updater` block with release
endpoints and a public key. Sign release artifacts before publishing so update
verification has a trusted key to check.

Full patterns: [tauri.md](references/tauri.md).

## Deep links

The `plugins.deep-link` block registers desktop URL schemes such as `myapp`.
Register only the schemes the app handles, and route the URL through a Rust
command or a single renderer entry point.

Full patterns: [tauri.md](references/tauri.md).

## Migration from Electron

The desktop process split still applies: a renderer web app, a narrow bridge,
and a backend that owns privileged work. Moving from Electron means replacing
the Node main process with Rust commands, the preload bridge with Tauri
invoke, and the Electron updater with Tauri's updater plugin. The Electron
runtime details remain in [rule-toolchain-electron](../rule-toolchain-electron/SKILL.md).

## See also

- [rule-platform-desktop](../rule-platform-desktop/SKILL.md) - desktop umbrella and runtime choice
- [rule-toolchain-electron](../rule-toolchain-electron/SKILL.md) - the Electron sibling runtime
- [rule-toolchain](../rule-toolchain/SKILL.md) - toolchain area index
- [rule-styleguide-html](../rule-styleguide-html/SKILL.md) and [rule-styleguide-css](../rule-styleguide-css/SKILL.md) - renderer markup and styling
