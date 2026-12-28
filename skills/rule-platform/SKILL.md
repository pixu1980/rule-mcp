---
name: rule-platform
description: >-
  Use when building platform-specific projects to route to the correct platform skill. Covers desktop, mobile (Expo and React Native), authentication (sessions, JWTs, OAuth/OIDC, passkeys), library authoring, and web conventions.
tags:
  - "platform"
  - "desktop"
  - "electron"
  - "tauri"
  - "auth"
  - "library"
  - "web"
  - "index"
frameworks: [all]
guardrails:
  - router-dead-link
  - router-tool-name
  - router-child-listed
  - router-quick-selection
  - router-no-stale-name
  - router-tag-single-owner
  - router-no-unsupported-platform
---

# rule-platform - Platform Skills Index

## Available Skills

| Skill                                                          | Platform           | Best For                                                            |
| -------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------- |
| [rule-platform-auth](../rule-platform-auth/SKILL.md)           | Web authentication | Sessions vs JWTs, OAuth/OIDC, passkeys, token store                 |
| [rule-platform-desktop](../rule-platform-desktop/SKILL.md)     | Desktop umbrella   | Choose Electron or Tauri, process split, security                   |
| [rule-toolchain-electron](../rule-toolchain-electron/SKILL.md) | Desktop runtime    | Electron main/preload/IPC, native APIs, packaging, signing, updates |
| [rule-toolchain-tauri](../rule-toolchain-tauri/SKILL.md)       | Desktop runtime    | Tauri Rust commands, config, updater, deep links                    |
| [rule-platform-library](../rule-platform-library/SKILL.md)     | npm package        | npm package structure, public API, dual ESM/CJS                     |
| [rule-platform-mobile](../rule-platform-mobile/SKILL.md)       | Mobile (Expo / RN) | Project shape, navigation, native boundaries, jest-expo, delivery   |
| [rule-platform-web](../rule-platform-web/SKILL.md)             | Web platform       | PWA/offline, browser APIs, performance budgets, SEO                 |

## Quick Selection Guide

```
Need desktop app?                       -> rule-platform-desktop (Electron: rule-toolchain-electron; Tauri: rule-toolchain-tauri)
Need a mobile app?                      -> rule-platform-mobile (Expo / React Native)
Need an auth strategy or passkeys?      -> rule-platform-auth
Need package shape or public API?       -> rule-platform-library (exports, public API, dual ESM/CJS)
Need to publish an npm package?         -> rule-process-npm-release
Need PWA, offline, browser APIs or web budgets? -> rule-platform-web
```

## See also

- [rule-frontend-react](../rule-frontend-react/SKILL.md) - React UI for desktop/web
- [rule-devops-docker](../rule-devops-docker/SKILL.md) - Docker deployment
- [rule-mcp](../rule/SKILL.md) - Central skill index
