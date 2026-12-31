# 324: Toolchain-tauri adopts the desktop family boundary with its own runtime contract

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: desktop, tauri, rust, toolchain, skills, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 323 fixed the desktop family shape: the umbrella chooses the framework, and
each runtime leaf owns its contract. `rule-toolchain-tauri` was created in
`bd3011a4` (68-line body plus `references/tauri.md`), and its plan asks for the
family decision shared with `rule-toolchain-electron` and for its own runtime
details. The family shape is shared; only the Tauri runtime contract differs.

## Decision

`rule-toolchain-tauri` adopts ADR 323 and points at it for the family boundary:
`rule-platform-desktop` keeps the framework choice, `rule-toolchain-tauri` owns
the Tauri runtime contract.

Leaf-specific application:

- **Runtime contract.** Rust commands annotated with `#[tauri::command]` and
  registered in `invoke_handler`, frontend invocation through
  `@tauri-apps/api/core`, `src-tauri/tauri.conf.json` (`build`, `frontendDist`,
  `devUrl`, `bundle`), the `plugins.updater` endpoints with a public key,
  `plugins.deep-link` schemes, and the migration note from Electron stay in the
  body and `references/tauri.md`.
- **Existing work.** `bd3011a4` already satisfied Phase 3 (skill body plus the
  Tauri reference; the desktop umbrella drops the moved sections and links the
  leaf) and Phase 4 router row and roadmap line (Neutralinojs keeps no path).
  The `tauri` detector entry is still missing from
  `packages/mcp/core/detector/_rules.data.js`, so that Phase 4 box stays open.
- **Rules.** The four planned Tier B rules (`tauri-command-allowlisted`,
  `tauri-csp-configured`, `tauri-update-signed`, `tauri-owner-named`) remain
  Phase 2 work; nothing is registered yet.

## Consequences

One home per fact: runtime choice in the umbrella, Tauri runtime details in the
leaf, Electron details in the sibling leaf, both listed from `rule-toolchain`.
No duplicate family ADR is written; the plan points at ADR 323 and records only
the Tauri specifics and the missing detector entry.

## What would end this

The owner reverses the toolchain naming, folds the Tauri runtime back into the
umbrella, or drops Tauri support altogether.

## Alternatives Considered

1. Repeat ADR 323 in full (rejected: two copies of the family boundary drift).
2. Mark Phase 4 complete without the detector entry (rejected: the plan asks for
   `tauri` in the detector table and it is absent).
3. Write the four rules in Phase 0 (rejected: Phase 1 fixtures first, Phase 2
   rules).
