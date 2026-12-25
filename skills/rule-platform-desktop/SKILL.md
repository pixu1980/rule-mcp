---
name: rule-platform-desktop
description: >-
  Use when building desktop applications with Electron or Tauri. Covers main/preload/renderer process split, security guards, native APIs, packaging, auto-update, signing, CI, and the performance review kit.
tags:
  - "platform"
  - "desktop"
  - "electron"
  - "tauri"
frameworks: [electron, tauri, desktop]
guardrails:
  - desktop-aux-served
  - desktop-no-duplicate-core-rules
  - desktop-no-ghost-plugin
  - desktop-no-stale-skill-id
  - desktop-owner-named
  - desktop-platform-matrix
---

# rule-platform-desktop - Desktop Applications with rule-mcp Principles

This skill is the **project type umbrella for desktop apps**. Choose a
framework below, pair it with a UI framework, and load the toolchain skill for
the runtime.

## Supported Desktop Frameworks

| Framework        | Toolchain skill             | Platform                   | Runtime               | Status               |
| ---------------- | --------------------------- | -------------------------- | --------------------- | -------------------- |
| **Electron**     | `rule-toolchain-electron`   | macOS, Windows, Linux      | Chromium + Node.js    | supported            |
| **Tauri**        | `rule-toolchain-tauri`      | macOS, Windows, Linux      | System webview + Rust | supported            |
| **Neutralinojs** | roadmap only, no skill path | macOS, Windows, Linux, Web | Native OS APIs        | planned, not a skill |

## When to use rule-platform-desktop

- Building a cross-platform desktop application with Electron or Tauri.
- Choosing Electron for the mature ecosystem and full Chromium APIs.
- Choosing Tauri for smaller bundles and a Rust-backed runtime.
- Setting up IPC between main, preload and renderer processes.
- Integrating native OS features (file system, shell, menus, notifications, auto-updater).
- Packaging, signing and shipping installers for macOS, Windows and Linux.
- Planning a migration from Electron to Tauri.

## Core rules

The inherited markup and CSS rules live in rule-styleguide-html and rule-styleguide-css.

## Process split

- **Renderer** is a web app: UI, markup and CSS rules come from the UI skills and
  rule-styleguide-html / rule-styleguide-css.
- **Preload** is the only bridge: `contextBridge` plus `ipcRenderer.invoke`,
  never `nodeIntegration`.
- **Main** is a thin entry point: lifecycle and windows only, with IPC handlers
  in domain modules and native APIs behind helper modules.

## Security guards

- `contextIsolation: true` always; `nodeIntegration: false` always.
- Preload goes through `contextBridge` only; never expose `ipcRenderer.on` or `require`.
- Keep a Content Security Policy in the HTML shell.
- Validate file paths with `path.resolve` and a prefix check.
- Keep `main.js` thin and handle IPC errors with try/catch.
- Use `worker_threads` for CPU-heavy work and clean up window references on close.
- Mock IPC for browser dev mode; throttle IPC calls with `requestAnimationFrame`.

## References

| File                                                                                      | Use for                                                                   |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [main-process.md](references/main-process.md)                                             | thin entry point, IPC handler modules, barrel, debugging, quick reference |
| [preload.md](references/preload.md)                                                       | context bridge rules, renderer mocking                                    |
| [native-apis.md](references/native-apis.md)                                               | fs, child process, shell, window management, PDF, crash reporting         |
| [packaging.md](references/packaging.md)                                                   | Forge versus builder, package.json skeleton, targets, CSP                 |
| [auto-update.md](references/auto-update.md)                                               | dependency chain, electron-updater, Tauri updater                         |
| [signing.md](references/signing.md)                                                       | macOS signing and notarization, Windows SmartScreen, distribution         |
| [ci.md](references/ci.md)                                                                 | release workflow and secrets                                              |
| [tauri.md](references/tauri.md)                                                           | Rust commands, config, deep links                                         |
| [electron-performance-playbook.md](references/knowledge/electron-performance-playbook.md) | performance review playbook                                               |

## Performance review kit

| File                                                                                               | Use for                                        |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| [decision-matrix.md](references/checklists/decision-matrix.md)                                     | symptom to likely cause to recommended move    |
| [electron-performance-pr-checklist.md](references/checklists/electron-performance-pr-checklist.md) | reviewing a PR that touches Electron internals |
| [code-review-prompt.md](references/prompts/code-review-prompt.md)                                  | driving a performance-focused review pass      |
| [refactor-prompt.md](references/prompts/refactor-prompt.md)                                        | refactoring existing Electron code             |
| [teaching-prompt.md](references/prompts/teaching-prompt.md)                                        | explaining a finding to the team               |
| [portable-system-prompt.md](references/prompts/portable-system-prompt.md)                          | running the reviewer outside this MCP server   |
| [audit-report-template.md](references/templates/audit-report-template.md)                          | writing up an audit                            |
| [pr-comment-template.md](references/templates/pr-comment-template.md)                              | leaving an actionable PR comment               |
| [refactor-plan-template.md](references/templates/refactor-plan-template.md)                        | planning a staged refactor                     |

## See also

- [rule](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-platform](../rule-platform/SKILL.md) - Platform skill index
- [rule-platform-web](../rule-platform-web/SKILL.md) - The renderer is a web app; its rules still apply
- [rule-frontend-workers](../rule-frontend-workers/SKILL.md) - Off-main-thread work in the renderer
- [rule-backend-workers](../rule-backend-workers/SKILL.md) - The main process is Node: same event loop, same worker_threads
