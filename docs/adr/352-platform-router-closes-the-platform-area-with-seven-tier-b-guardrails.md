# 352: Platform router closes the platform area with seven Tier B guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: platform, router, guardrails, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The platform area closes with five leaf skills: `rule-platform-auth`,
`rule-platform-desktop`, `rule-platform-library`, `rule-platform-mobile` and
`rule-platform-web`. The leaf records carry the family boundaries: ADR 308
keeps desktop as an umbrella delegating runtime detail to
`rule-toolchain-electron` and `rule-toolchain-tauri`; ADR 310 keeps auth
strategy in `rule-platform-auth` and lifecycle in `rule-backend-security`; ADR
312 keeps package/API contract in `rule-platform-library` and release/changelog
with their owners; ADR 314 makes Expo and React Native the supported mobile
stack; ADR 316 keeps web performance/PWA/browser APIs/SEO in
`rule-platform-web`. ADRs 309, 311, 313, 315 and 317 record the Tier B
advisory dual-detection rule design for the leaves.

Re-measured state: the mobile leaf plan exists and is done
(`_rule-mcp-platform-mobile.md`, index row `#85`), the router table already
carries the five child rows, `FRAMEWORK_RULES` and `FRAMEWORK_SKILL_MAP`
already map `expo` and `react-native` to `rule-platform-mobile`, and
`ROUTER_GAPS` has no `rule-platform` entry. The plan's mobile/red evidence is
stale; the remaining measured red is tag overlap (the router tags still claim
`desktop`, `electron`, `tauri`, `auth`, `library`, `web` alongside `platform`
and `index`).

## Decision

`rule-platform` owns seven Tier B advisory guardrails, no promotion:

- **Six shared router rules.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`. Generic checks reuse
  `GUARDRAIL_HELPERS.router`; `router-tag-single-owner` flags the detail tags
  until Phase 4 trims the router to `platform` and `index`.
- **One platform advertising rule.** `router-no-unsupported-platform` rejects
  a platform named in the description or tags with no skill serving it. All
  currently named platforms are served (desktop, mobile/Expo/React Native,
  auth, library, web; electron and tauri have toolchain skills), so it is
  clean live and proven by its corpus.
- **Area closure.** `rule-platform` owns the closure and routing: desktop,
  library, web, auth and mobile; it delegates desktop runtime detail to the
  toolchain leaves, publishing to `rule-process-npm-release`, shared component
  rules to `rule-frontend`/`rule-styleguide`, and auth lifecycle to
  `rule-backend-security`. No platform leaf is copied or duplicated here.
- **Seven total and paths.** Fixtures live under
  `scripts/__tests__/fixtures/platform-router/` and corpus pairs in
  `scripts/__tests__/fixtures/platform-router-corpus.mjs`, not the ratcheted
  `guardrail-corpus.mjs`; the plan's `tests/fixtures/...` and `src/core/...`
  paths are stale.

## Consequences

The platform area gets a checked closing router: coverage, tags and platform
advertising are enforced while the five leaves keep their own boundaries. The
mobile promise is already backed by a leaf and detector mappings, so the
remaining Phase 4 work is tag hygiene and door verification.

## What would end this

The owner moves the shared router checks into `rule-process`, folds a platform
leaf back into the router, or renames the platform area.

## Alternatives Considered

1. Re-open the mobile plan from this router (rejected: it exists and is done).
2. Duplicate desktop runtime rules into the router (rejected: ADR 308 keeps
   Electron/Tauri detail in their toolchain leaves).
3. Leave the detail tags on the router (rejected: six tag overlaps are the
   measured drift this plan closes).
