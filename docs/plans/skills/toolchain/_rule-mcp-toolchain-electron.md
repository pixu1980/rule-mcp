# rule-toolchain-electron - plan

Status: `done`
Notes: Phase 5 verification green; electron suite, corpus/routing, census and lint clean. Index row `#86`.

Area: toolchain, leaf. It takes the Electron depth that today lives inside
`rule-platform-desktop` (808 lines, the largest skill in the catalog) and gives
it a home a reader can route to. Siblings: `rule-toolchain-tauri`, the eight build
tool leaves, and `rule-toolchain` (the router).

## Evidence base (measured 2026-10-21)

`rule-platform-desktop` documents Electron in full and advertises three skill
plugins that do not exist (`rule-platform-desktop/electron`, `/tauri`,
`/neutralino`). Its plan (`rule-platform-desktop`, phase 4) turns the first two
into real skills. The material to move:

| Section in `rule-platform-desktop`                         | Lines | Destination                 |
| ---------------------------------------------------------- | ----: | --------------------------- |
| Main process patterns, IPC modules, barrel                 |   ~70 | body                        |
| Preload and context bridge, renderer mocking               |   ~45 | body                        |
| Native APIs (fs, child process, shell, windows, PDF)       |   ~65 | `references/native-apis.md` |
| Packaging with electron-builder, targets, CSP              |   ~60 | `references/packaging.md`   |
| Auto-update (electron-updater), code signing, notarization |  ~130 | `references/signing.md`     |
| CI release workflow, crash reporting, debugging            |   ~90 | `references/ci.md`          |
| Performance playbook and checklists (aux tree)             |   580 | `references/`               |

Electron is also the framework with the real signatures worth a rule: node
integration left on in the renderer, `webSecurity` disabled, a preload exposing
`ipcRenderer` wholesale, and an updater that downloads without a signature check.

## The five rules

| id                             | Rejects                                                                | Tier | Today |
| ------------------------------ | ---------------------------------------------------------------------- | ---- | ----- |
| `electron-no-node-integration` | `nodeIntegration: true` in the renderer                                | B    | n/a   |
| `electron-web-security-on`     | `webSecurity: false` or a relaxed CSP                                  | B    | n/a   |
| `electron-preload-minimal`     | A preload that exposes `ipcRenderer` or a whole module to the page     | B    | n/a   |
| `electron-update-signed`       | An update path that does not verify a signature                        | B    | n/a   |
| `electron-owner-named`         | A section delegating packaging, signing or CI without naming the owner | B    | n/a   |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-toolchain` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR: the desktop family shape. The umbrella keeps the choice; this leaf
      owns the Electron runtime contract (ADR 323).

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/toolchain-electron/`: `clean/`, `node-integration/`,
      `web-security-off/`, `wide-preload/`, `unsigned-update/`, each with a
      one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-toolchain-electron`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-toolchain-electron/guardrails/`: five rule files plus
      `index.js`.
- [x] `guardrails:` frontmatter, ids equal to the exports.
- [x] Green the Phase 1 suites.

### Phase 3 - The skill

- [x] `skills/rule-toolchain-electron/SKILL.md`: main/preload/IPC, native APIs,
      packaging, signing, auto-update, plus the performance material as
      references (already created in bd3011a4; 117-line body plus twelve references).
- [x] `rule-platform-desktop` phase 4 drops the moved sections and links here (already done in bd3011a4; 75-line umbrella links the leaf).

### Phase 4 - Wire it in

- [x] `rule-toolchain` router row and Quick Selection line (already present from bd3011a4).
- [x] `src/core/detector/_rules.data.js`: `electron` maps to this skill, with the
      umbrella as fallback (already present from bd3011a4 at `packages/mcp/core/detector/_rules.data.js`).
- [x] `rule-platform-desktop` keeps a row that points at this leaf (already present from bd3011a4).

### Phase 5 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-toolchain-electron/guardrails/`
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

- Phase 0 complete: ADR 323 records the desktop family boundary (umbrella owns
  the framework choice, this leaf owns the Electron runtime contract) and points
  at ADR 308 for the creation. Phase 3 and Phase 4 boxes were already satisfied
  by `bd3011a4` (`rule-toolchain-electron` body 117 lines, twelve served
  references, umbrella links, router/Quick Selection row and detector mapping
  with fallback); they were ticked with that record instead of redone.
- Phase 5 complete: electron guardrail suite 15/15; corpus/routing/router-child
  11/11 (routing 79/101 and 98/101); census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- Phase 2 complete: five Tier B advisory rules (`electron-no-node-integration`,
  `electron-web-security-on`, `electron-preload-minimal`,
  `electron-update-signed`, `electron-owner-named`) with `_electron-source.js`
  helper, `index.js` and matching frontmatter; corpus each 1.00/1.00 (1/1);
  no promotion step exists for Tier B. Catalog scan: electron tree 0 findings,
  whole catalog 0 findings; census 272 rules in 55 skill directories.
- Phase 1 complete: five fixture trees, `toolchain-electron-corpus.mjs` with
  five pairs (ten entries) spread into the scores fixture, and five red suites
  failing with `rule not found`.
- Path corrections: fixtures live under
  `scripts/__tests__/fixtures/toolchain-electron/`, corpus pairs in
  `toolchain-electron-corpus.mjs` spread into the scores fixture (not the
  ratcheted `guardrail-corpus.mjs`); detector path is
  `packages/mcp/core/detector/_rules.data.js`; verification gates use
  `packages/mcp/core/...`.
- The move is the point: 808 lines of Electron advice inside a platform umbrella
  is a document, not a skill a router can reach. The four security rules are the
  ones a reviewer can enforce today.
- `rule-toolchain-desktop` was the alternative name; the owner chose the toolchain
  area, which is where the build and packaging tooling already lives.
