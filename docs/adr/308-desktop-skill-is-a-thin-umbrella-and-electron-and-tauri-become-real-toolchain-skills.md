# 308: Desktop skill is a thin umbrella and Electron and Tauri become real toolchain skills

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, desktop, electron, tauri, skills, references, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`skills/rule-platform-desktop/SKILL.md` is 808 lines, the largest skill, with
ten auxiliary files and 580 lines under `checklists/`, `knowledge/`, `prompts/`
and `templates/`. No tool, test or resource reads those folders, so 580 lines
of the catalog are unreachable through the rule-mcp surface. The framework
table names three plugin paths (`rule-platform-desktop/electron`,
`rule-platform-desktop/tauri`, `rule-platform-desktop/neutralino`) that do not
exist as skills or directories, while the body documents full Tauri patterns
against a missing plugin. `rule-platform` advertises desktop, mobile (Expo),
library authoring and web, carries an `expo` tag and has no mobile skill.

Demand measured across the catalog on 2026-10-21: Electron appears in 5 skills
and Tauri in 1 (this skill); Neutralinojs appears once, only in this roadmap;
Wails and NW.js appear zero times; Expo appears in 12 skills and React Native
in 5, the largest gap; Capacitor appears zero times; Vitest and Playwright are
already owned by `rule-devops-testing`; webpack, esbuild and Bun appear 6, 5 and
7 times and are build-tool candidates rather than urgent platform gaps.

## Decision

`rule-platform-desktop` becomes a thin navigable umbrella. `SKILL.md` keeps the
framework table with honest status, when to use it, the main/preload/renderer
process split, the security guards, and one pointer per file under
`references/`. The body material and the four auxiliary folders move under
`references/`: `main-process.md`, `preload.md`, `native-apis.md`,
`packaging.md`, `auto-update.md`, `signing.md`, `ci.md`, `tauri.md`, the
performance playbook, and the moved `checklists/`, `prompts/` and `templates/`.
`references/` is the single served folder; a new resource lists and fetches a
skill's references, and the census, resource counts and docs-accuracy test move
with that surface. Other skills keep their own migration plans and do not move
here.

Electron and Tauri become real skills in the toolchain area, under the names
the owner chose: `rule-toolchain-electron` and `rule-toolchain-tauri`. The
umbrella table keeps one row per real skill and a roadmap line for Neutralinojs
with no plugin path in it. The `electron` detector entry maps to
`rule-toolchain-electron` with the umbrella as fallback; `rule-platform` gets a
row per new skill and drops the mobile claim and `expo` tag until a mobile skill
exists. The toolchain area count moves from 8 to 10.

The wider shortlist waits for the owner verdict: `rule-platform-mobile` with
Expo is the measured gap; Neutralinojs, Wails and NW.js get no skill; Vitest,
Playwright, webpack, esbuild and Bun stay where they are; Capacitor stays on
watch. Electron and Tauri are already decided and are not part of that pending
question.

## Consequences

The desktop skill becomes readable as an entry point instead of a monolith, and
every auxiliary file has a served surface rather than sitting unread. Two ghost
plugin paths become real skill directories; Neutralinojs stays a roadmap line
and cannot be mistaken for an installable plugin. The router, detector, plan
index and dependency map must move together in Phases 4 and 5. A new platform
candidate needs measured catalog demand and an owner verdict before it becomes a
skill.

## What would end this

The references resource is dropped and the auxiliary files must be declared in
the body instead, or the owner reverses the toolchain naming in favour of
`rule-platform-desktop-electron` and `rule-platform-desktop-tauri`.

## Alternatives Considered

1. Keep the 808-line skill and serve nothing (rejected: the unserved lines are
   the measured bug, not the file size).
2. Keep plugins as subpaths under `rule-platform-desktop` (rejected: no skill
   directory or detector target exists for a subpath, and the table already
   failed that way).
3. Name the new skills `rule-platform-desktop-electron` and
   `rule-platform-desktop-tauri` (rejected: the owner chose the toolchain area,
   where build and packaging tooling already lives).
4. Add `rule-platform-mobile` in this pass (deferred: the shortlist is a
   separate owner verdict, not part of the desktop trim).
