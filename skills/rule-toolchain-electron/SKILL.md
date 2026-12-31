---
name: rule-toolchain-electron
description: >-
  Use when building desktop applications with Electron. Covers main/preload/IPC process boundaries, native APIs, packaging, signing, auto-update, and the performance review kit.
tags:
  - "electron"
  - "desktop"
  - "toolchain"
  - "runtime"
frameworks: [electron, desktop]
guardrails:
  - electron-no-node-integration
  - electron-web-security-on
  - electron-preload-minimal
  - electron-update-signed
  - electron-owner-named
---

# rule-toolchain-electron - Electron Desktop Runtime

## Overview

Electron runs a Node.js main process beside Chromium renderer windows. This
skill owns the Electron runtime contract: process boundaries, native APIs,
packaging, signing, updates and the performance review kit. The umbrella for
choosing a desktop runtime is [rule-platform-desktop](../rule-platform-desktop/SKILL.md);
the sibling runtime is [rule-toolchain-tauri](../rule-toolchain-tauri/SKILL.md).

## Main process and IPC

The main entry creates windows and delegates IPC to domain modules; it does not
grow business logic. Keep `nodeIntegration: false` and `contextIsolation: true`.

- Thin `electron/main.js`: lifecycle and window creation only.
- `electron/ipc/` domain handlers registered through a barrel.
- Channel names are kebab-case and every request uses `ipcMain.handle`.

Full patterns: [main-process.md](references/main-process.md).

## Preload and context bridge

Preload exposes one named function per channel through `contextBridge` and
`ipcRenderer.invoke`. Never expose `ipcRenderer.on`, `nodeRequire` or `process`.
Provide a browser-mode mock so the renderer still runs in a plain browser during
development.

Full patterns: [preload.md](references/preload.md).

## Native APIs

File system, child processes, shell opening, window management and PDF
generation live behind helper modules in the main process. Validate paths with
`path.resolve` and a prefix check, and keep slow work off the main thread.

Full patterns: [native-apis.md](references/native-apis.md).

## Packaging

Use Electron Forge or electron-builder, declare targets per platform, and keep
the production `package.json` skeleton lean. The HTML shell carries a Content
Security Policy.

Full patterns: [packaging.md](references/packaging.md).

## Signing and distribution

macOS releases need signing and notarization; Windows releases need a trusted
certificate or a store path. Sign before notarizing, and notarize before
auto-update can work on macOS. Distribution choices are covered with the signing
chain.

Full patterns: [signing.md](references/signing.md).

## Auto-update

Auto-update is one chain: code signing, notarization, a release feed. Configure
the `publish` block, generate update metadata in CI, and send progress to the
renderer through IPC.

Full patterns: [auto-update.md](references/auto-update.md).

## CI and operations

The release workflow builds per platform in a matrix, uploads artifacts, and
keeps signing secrets in CI. Crash reporting covers main and renderer; debugging
techniques and DevTools extensions live with the main-process notes.

Full patterns: [ci.md](references/ci.md).

## Performance review kit

The performance playbook and review assets ship with this skill:

| File                                                                                               | Use for                                                                 |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [electron-performance-playbook.md](references/knowledge/electron-performance-playbook.md)          | IPC, window management, main-process responsiveness, startup and memory |
| [decision-matrix.md](references/checklists/decision-matrix.md)                                     | symptom to likely cause to recommended move                             |
| [electron-performance-pr-checklist.md](references/checklists/electron-performance-pr-checklist.md) | reviewing a PR that touches Electron internals                          |
| [code-review-prompt.md](references/prompts/code-review-prompt.md)                                  | driving a performance-focused review pass                               |
| [refactor-prompt.md](references/prompts/refactor-prompt.md)                                        | refactoring existing Electron code                                      |
| [teaching-prompt.md](references/prompts/teaching-prompt.md)                                        | explaining a finding to the team                                        |
| [portable-system-prompt.md](references/prompts/portable-system-prompt.md)                          | running the reviewer outside this MCP server                            |
| [audit-report-template.md](references/templates/audit-report-template.md)                          | writing up an audit                                                     |
| [pr-comment-template.md](references/templates/pr-comment-template.md)                              | leaving an actionable PR comment                                        |
| [refactor-plan-template.md](references/templates/refactor-plan-template.md)                        | planning a staged refactor                                              |

## Security guards

- `contextIsolation: true` always; `nodeIntegration: false` always.
- Preload goes through `contextBridge` only; never expose `ipcRenderer.on` or `require`.
- Keep a Content Security Policy in the HTML shell.
- Validate file paths with `path.resolve` and a prefix check.
- Keep `main.js` thin and handle IPC errors with try/catch.
- Use `worker_threads` for CPU-heavy work and clean up window references on close.
- Mock IPC for browser dev mode; throttle IPC calls with `requestAnimationFrame`.

## See also

- [rule-platform-desktop](../rule-platform-desktop/SKILL.md) - desktop umbrella and runtime choice
- [rule-toolchain-tauri](../rule-toolchain-tauri/SKILL.md) - the Tauri sibling runtime
- [rule-toolchain](../rule-toolchain/SKILL.md) - toolchain area index
- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) and [rule-styleguide-html](../rule-styleguide-html/SKILL.md) - renderer styling and markup owners
- [rule-frontend-workers](../rule-frontend-workers/SKILL.md) and [rule-backend-workers](../rule-backend-workers/SKILL.md) - worker threads and process boundaries
