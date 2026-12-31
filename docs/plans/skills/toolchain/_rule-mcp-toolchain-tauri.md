# rule-toolchain-tauri - plan

Status: `done`
Notes: Phase 4 detector and Phase 5 verification green; plan closed. Index row `#87`.

Area: toolchain, leaf. It takes the Tauri material that today sits inside
`rule-platform-desktop` as a second framework under an Electron-shaped umbrella.
Siblings: `rule-toolchain-electron`, the eight build tool leaves, `rule-toolchain`.

## Evidence base (measured 2026-10-21)

`rule-platform-desktop` documents Tauri in four places, all of them reachable only
by reading 808 lines:

| Section           | Content                                                        |
| ----------------- | -------------------------------------------------------------- |
| Tauri Patterns    | IPC with Rust commands, frontend invocation, `tauri.conf.json` |
| Auto-Update       | the built-in updater and its plugin config                     |
| Code Signing      | the signing path shared with the desktop build                 |
| Protocol Handling | deep links in `tauri.conf.json`                                |

The same file advertises `rule-platform-desktop/tauri` as a skill plugin, and no
such plugin, skill or directory exists. This plan is that plugin, named in the
area the owner chose.

## The four rules

| id                          | Rejects                                                                | Tier | Today |
| --------------------------- | ---------------------------------------------------------------------- | ---- | ----- |
| `tauri-command-allowlisted` | A Rust command reachable without an explicit allowlist entry           | B    | n/a   |
| `tauri-csp-configured`      | A `tauri.conf.json` with no CSP                                        | B    | n/a   |
| `tauri-update-signed`       | An updater configured without signature verification                   | B    | n/a   |
| `tauri-owner-named`         | A section delegating packaging, signing or CI without naming the owner | B    | n/a   |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-toolchain` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR: the desktop family shape, shared with `rule-toolchain-electron`: one
      leaf per runtime, the umbrella keeps the choice (pointer ADR 324 adopts ADR 323).

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/toolchain-tauri/`: `clean/`, `open-command/`,
      `no-csp/`, `unsigned-update/`, each with a one-line `README.md`.
- [x] Four `CORPUS` pairs bound to `rule-toolchain-tauri`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-toolchain-tauri/guardrails/`: four rule files plus `index.js`.
- [x] `guardrails:` frontmatter, ids equal to the exports.
- [x] Green the Phase 1 suites.

### Phase 3 - The skill

- [x] `skills/rule-toolchain-tauri/SKILL.md`: Rust commands, config, updater,
      deep links, plus the migration note from Electron (already created in bd3011a4; 68-line body plus `references/tauri.md`).
- [x] `rule-platform-desktop` phase 4 drops the moved sections and links here (already done in bd3011a4; 75-line umbrella links the leaf).

### Phase 4 - Wire it in

- [x] `rule-toolchain` router row (already present from bd3011a4, with Quick Selection line).
- [x] `src/core/detector/_rules.data.js`: `tauri` maps here (actual path `packages/mcp/core/detector/_rules.data.js`; `@tauri-apps/api` rule, skill mapping and umbrella fallback, with detector test).
- [x] `rule-platform-desktop` roadmap line for Neutralinojs keeps no path (already present from bd3011a4).

### Phase 5 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-toolchain-tauri/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - The skill            | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Wire it in           | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 5 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 0 complete: ADR 324 adopts ADR 323 (desktop family boundary) and records
  only Tauri specifics. Phase 3 boxes and the router/roadmap Phase 4 boxes were
  already satisfied by `bd3011a4` (68-line body plus `references/tauri.md`,
  umbrella links, router row and Quick Selection, roadmap line without path) and
  are ticked with that record. The `tauri` detector entry is still absent from
  `packages/mcp/core/detector/_rules.data.js` and remains open for Phase 4.
- Phase 4/5 complete: `@tauri-apps/api` detects `tauri`, mapped to
  `rule-toolchain-tauri` with `rule-platform-desktop` fallback and detector
  tests (9/9); tauri suite 8/8, corpus/routing/router-child 11/11, census
  current, lint exit 0 and `node --check` ok; no `typecheck` script exists.
- Phase 2 complete: four Tier B advisory rules (`tauri-command-allowlisted`,
  `tauri-csp-configured`, `tauri-update-signed`, `tauri-owner-named`) with
  `_tauri-source.js` helper, `index.js` and matching frontmatter; corpus each
  1.00/1.00 (1/1); no promotion step exists for Tier B. Catalog scan: tauri
  tree 0 findings, direct 0, whole catalog 0 findings; census 276 rules in 56
  skill directories.
- Phase 1 complete: four fixture trees, `toolchain-tauri-corpus.mjs` with four
  pairs (eight entries) spread into the scores fixture, and four red suites
  failing with `rule not found`.
- Path corrections: fixtures live under
  `scripts/__tests__/fixtures/toolchain-tauri/`, corpus pairs in
  `toolchain-tauri-corpus.mjs` spread into the scores fixture (not the
  ratcheted `guardrail-corpus.mjs`); detector path is
  `packages/mcp/core/detector/_rules.data.js`; verification gates use
  `packages/mcp/core/...`.
- Tauri has one measured mention in the whole catalog today, all of it inside
  `rule-platform-desktop`. That is the honest demand signal: this leaf exists so
  the umbrella can stop pretending to be two runtimes at once.
- If the Tauri material does not survive the move, the alternative is to delete
  it and let the umbrella say "Electron only" (see the plan's own note on the
  ghost plugins). This plan assumes it survives.
