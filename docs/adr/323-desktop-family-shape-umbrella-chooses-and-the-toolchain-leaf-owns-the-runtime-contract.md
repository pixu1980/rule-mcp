# 323: Desktop family shape: the umbrella chooses, the toolchain leaf owns the runtime contract

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: desktop, electron, tauri, toolchain, skills, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 308 made `rule-platform-desktop` a thin umbrella and created
`rule-toolchain-electron` and `rule-toolchain-tauri` as real toolchain skills.
`rule-toolchain-electron` is already live (117-line body plus twelve served
references, router row, detector mapping and umbrella links landed in
`bd3011a4`). Its plan still asks for a family-shape decision, so the boundary
between the umbrella and the leaf needs one record instead of a second copy of
ADR 308.

## Decision

The desktop family has one boundary: `rule-platform-desktop` owns the framework
choice. Its table compares Electron, Tauri and the Neutralinojs roadmap line,
keeps the platform matrix and the process-split overview, and points at the
leaves. `rule-toolchain-electron` owns the Electron runtime contract: main,
preload and IPC boundaries, native APIs, packaging, signing, auto-update, CI
and the performance review kit, served through its `references/` folder.
`rule-toolchain-tauri` owns the sibling Tauri contract under the same shape.

The umbrella does not restate runtime details, and the leaf does not re-decide
the framework choice. Existing work already satisfies part of this plan:
`bd3011a4` created the skill body, its references, the umbrella rows, the
router row and Quick Selection line, and the detector mapping with the umbrella
fallback; those boxes are ticked with that record rather than redone. The
family rules planned for this leaf (four Electron safety rules and
`electron-owner-named`) remain a separate Phase 2 deliverable.

## Consequences

One home per fact: choice in the umbrella, Electron runtime in the leaf, both
reachable from `rule-toolchain`. The Electron depth that lived inside the
808-line platform skill is now a routed skill with a served reference folder.
A new desktop runtime needs an umbrella row and a leaf, not a longer umbrella
body.

## What would end this

The owner reverses the toolchain naming or folds the Electron runtime back into
the platform umbrella.

## Alternatives Considered

1. Keep runtime details in the umbrella (rejected: the 808-line monolith is
   what ADR 308 split).
2. Put the framework choice in the leaf (rejected: the user reaches a platform
   umbrella before knowing the runtime).
3. Write a second implementation ADR for the already-created skill (rejected:
   ADR 308 records the creation; this record only fixes the boundary and the
   already-satisfied boxes).
