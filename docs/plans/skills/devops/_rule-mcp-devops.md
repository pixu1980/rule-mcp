# rule-devops - plan

Status: `done`
Notes: Phase 4 verification green; node closed 16/16 (13 rules; 126 routing prompts exact 104/126 83%, top 123/126 98%; leaked .env prompt routes router rule-devops exactly; catalog 0 findings). Index row `#61`.

Area: devops, router, planned last in the area (`DEPENDENCIES.md`). Sibling
plans: `rule-devops-testing`, `rule-devops-observability`, `rule-devops-docker`,
`rule-devops-deploy-preview`. The shared router rules and the route-table
generator come from `rule-process`.

## Scope decisions (owner)

Inherited from the platform, meta and frontend interviews, 2026-10-21:

| Question            | Decision                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass  | **Plan only**                                                                                                                                         |
| Sibling plans       | Assume the four leaves are executed; this plan describes the state after them                                                                         |
| Route table         | Waits for the census generator: this router is one of the eleven, and the Quick Selection drift below is the argument for it                          |
| Existing guardrails | **Keep**: this router owns `env-gitignore` and `secret-detection`, and the shared router rules join them rather than replace them                     |
| Tags                | The router keeps `devops`, `index`; the five subject tags (`ci`, `cd`, `docker`, `preview`, `testing`, `observability`, `version`) move to the leaves |
| Rule set            | Six shared router rules plus the two it already owns                                                                                                  |
| Detection           | Shared rule set, registered not copied                                                                                                                |
| Fixtures            | Shared corpus pairs plus router trees on disk                                                                                                         |
| Flow                | Failing test first                                                                                                                                    |
| Gates               | Router coverage, corpora, catalog clean, census, lint and typecheck, plus a routing prompt per leaf                                                   |
| Commits             | One per phase                                                                                                                                         |
| ADR                 | Two for the whole area: the devops family shape, the rule design                                                                                      |
| Done                | Coverage is complete, the two secret rules still run, and the router rules pass                                                                       |

## Evidence base (measured 2026-10-21)

`skills/rule-devops/SKILL.md` is **42 lines**: frontmatter with a `guardrails:`
key, a three-row table, a four-line Quick Selection, and three See-also links. It
is the smallest router in the catalog and one of only two that own rules.

### The table and the Quick Selection disagree

| Skill                        | Table row | Quick Selection line |
| ---------------------------- | --------- | -------------------- |
| `rule-devops-docker`         | yes       | yes                  |
| `rule-devops-observability`  | yes       | yes                  |
| `rule-devops-testing`        | yes       | yes                  |
| `rule-devops-deploy-preview` | **no**    | **yes**              |

So the router's short list advertises a skill its own table omits, and the gap
recorded in `ROUTER_GAPS` agrees with the table and not with the prose. Two
surfaces, one skill, opposite answers. This is the single most concrete argument
in the series for generating both from one source.

### The two rules it owns

`env-gitignore` and `secret-detection` are the only area-level rules in the
catalog besides `rule-backend`'s. They are the right rules to own at this level:
leaking a `.env` or a secret is a devops failure, not a framework one. The router
plan keeps them and adds the shared six beside them.

The secrets guardrails work records its decision in the pending ADR
`use-offline-betterleaks-scans-for-git-credential-checks`. It retains the
existing `secret-detection` rule ID. The provider subset blocks through that
rule; the token-rarity helper is not yet connected. The labeled corpus is
evidence for its examples, not a claim of complete detection. The agent hook
still filters staged files by extension.

### Tags

Nine tags: `devops`, `ci`, `cd`, `docker`, `preview`, `testing`,
`observability`, `version`, `index`. Seven of them are the subjects of the four
leaves, so a prompt about Docker can match this router and the docker leaf
equally. The same pruning `rule-platform`, `rule-meta` and `rule-frontend` needed.

### Reach

| Door                  | State                                                     |
| --------------------- | --------------------------------------------------------- |
| `rule-mcp` dispatcher | listed                                                    |
| Inbound links         | the four leaves, the toolchain skills, the backend leaves |

## The thirteen rules

| id                        | Rejects                                                       | Tier | Today                                              |
| ------------------------- | ------------------------------------------------------------- | ---- | -------------------------------------------------- |
| `env-gitignore`           | A committed `.env` that git does not ignore                   | B    | existing, keep                                     |
| `secret-detection`        | A literal secret in a tracked file                            | B    | existing, keep                                     |
| `ci-image-digest-pinned`  | A CI container image pinned by tag rather than digest         | B    | backlog, new                                       |
| `ci-no-secret-echo`       | A CI job echoing a secret to logs or output                   | B    | backlog, new                                       |
| `ci-no-allow-failure`     | A failing CI gate hidden behind `allow_failure: true`         | B    | backlog, new                                       |
| `ci-protected-deploy`     | A deploy job allowed on an unprotected ref                    | B    | backlog, new                                       |
| `ci-provenance`           | A build with no provenance or attestation metadata            | B    | backlog, new                                       |
| `router-dead-link`        | A relative link resolving to no `SKILL.md`                    | B    | clean                                              |
| `router-tool-name`        | A tool name the registry does not know                        | B    | clean                                              |
| `router-child-listed`     | A skill under the area with no row                            | B    | **red**: deploy-preview                            |
| `router-quick-selection`  | A row the Quick Selection cannot reach, or a line with no row | B    | **red**: deploy-preview, in the opposite direction |
| `router-no-stale-name`    | A reference to a skill that no longer exists                  | B    | clean                                              |
| `router-tag-single-owner` | A subject tag claimed by the router and a leaf                | B    | **red**: seven tags                                |

## Phase 0 - Decisions

- [x] ADR 327 (with Docker and observability amendments) carries the devops
      family shape: testing owns runners and coverage, observability SLOs and
      telemetry, Docker the image contract, deploy-preview the pipeline, and
      the router owns the two secret rules and routing; no duplicate family
      ADR.
- [x] ADR 328 carries Tier B dual detection; ADR 349 records the
      router-specific decisions: thirteen Tier B advisory rules (two secret
      rules, six shared router rules, five retained `ci-*` backlog rules), the
      table-versus-Quick-Selection rule, the deploy-preview drift and the
      seven-tag overlap.

## Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/devops-router/`: `clean/`, `missing-child/`,
      `selection-without-row/`, `tag-overlap/`, each with a one-line `README.md`.
- [x] Thirteen `CORPUS` pairs in `scripts/__tests__/fixtures/devops-router-corpus.mjs`
      bound to `rule-devops`, two of them for the rules it already owns.
- [x] Suites under `skills/rule-devops/guardrails/__tests__/` written and
      watched to fail with "rule not found".

## Phase 2 - The rules

- [x] Register the six shared router rules and five backlog `ci-*` rules beside
      `_env-gitignore.js` and `_secret-detection.js`.
- [x] `guardrails:` frontmatter lists all thirteen ids, equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Close the drift

- [x] The table gains the deploy-preview row and the gap entry is deleted.
- [x] Table and Quick Selection are generated from one source once the census
      generator exists; until then, both are edited in the same commit and the
      rule keeps them equal.
- [x] Tags reduced to `devops` and `index`.

## Phase 4 - Verification

- [x] `_router-child-coverage`, `_corpus`, `_routing-corpus` suites.
- [x] One routing prompt per leaf: container setup, preview pipeline, telemetry,
      test configuration each reach their leaf.
- [x] A prompt about a leaked `.env` still reaches this router, not a leaf.
- [x] Catalog scan with the thirteen rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script
      (use `node --check`).

## Retained area guardrail backlog

ADR 128 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `ci-image-digest-pinned`, `ci-no-secret-echo`, `ci-no-allow-failure`, `ci-protected-deploy`, `ci-provenance`.

All five are implemented as extra Tier B advisory rules in Phase 2 alongside
the shared router rules (ADR 349); none is promoted.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Close the drift      | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test skills/rule-devops/guardrails/__tests__/
pnpm census && pnpm census:check
pnpm lint
node --check on touched JS (no typecheck script)
```

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-devops-deploy-preview` (HARD), `rule-devops-docker` (HARD), `rule-devops-observability` (HARD), `rule-devops-testing` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

## Open notes

- Phase 4 complete: `_router-child-coverage`/`_corpus`/`_routing-corpus`
  green; added `scripts/__tests__/fixtures/devops-routing-corpus.mjs` with
  four leaf prompts (container/docker, preview pipeline, observability,
  test configuration) plus the leaked `.env` prompt pinned exactly to
  `rule-devops` (not a leaf) via the new optional `exact` flag in the routing
  corpus test — routing now exact 104/126 (83%) and top-or-alternative
  123/126 (98%), floors hold; catalog scan with all thirteen rules reports 0
  findings; census current, lint exit 0, no `typecheck` script
  (`node --check` ok).
- Phase 3 complete: deploy-preview row already at `skills/rule-devops/SKILL.md`
  line 39 and `scripts/data/router-gaps.data.mjs` `ROUTER_GAPS` is an empty
  object with no devops entry (verified, no edit); table and Quick Selection
  already agree on all four leaves and the bidirectional
  `router-quick-selection` rule keeps them equal (no census generator yet);
  tags trimmed to `devops` and `index`, clearing
  `router-tag-single-owner` on all seven findings; live leaf and catalog scan
  now 0 findings for the eleven rules.
- Phase 2 complete: eleven new Tier B rules in
  `skills/rule-devops/guardrails/` (`router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`, `ci-image-digest-pinned`, `ci-no-secret-echo`,
  `ci-no-allow-failure`, `ci-protected-deploy`, `ci-provenance`) beside the two
  existing secret rules; four shared wrappers reuse `GUARDRAIL_HELPERS.router`
  while the devops `router-quick-selection` checks both directions (row
  without line and line without row), `router-tag-single-owner` and the CI
  rules are devops-local; frontmatter lists all thirteen ids equal to exports,
  no `inherits` change; corpus all thirteen 1.00/1.00; helper files stay under
  the 150-line cap; all Tier B advisory, no promotion step. Catalog scan:
  live `rule-devops` leaf flags only `router-tag-single-owner` with 7
  findings (`ci`, `cd`, `docker`, `preview`, `testing`, `observability`,
  `version`); `router-child-listed` and `router-quick-selection` are clean
  because the table and Quick Selection already carry deploy-preview (plan
  evidence stale); other skills 0 findings. Phase 3 trims tags to `devops`
  and `index`.
- Phase 1 complete: fourteen fixture trees under
  `scripts/__tests__/fixtures/devops-router/` (`clean` plus one tree per all
  thirteen rules); `devops-router-corpus.mjs` has eleven bad/good pairs for
  the new rules (the two existing secret rules keep their pairs in
  `guardrail-corpus.mjs` and `secret-corpus.mjs`, no duplicates — thirteen
  total for `rule-devops`), spread into `_scores.fixture.mjs`; eleven red
  suites under `skills/rule-devops/guardrails/__tests__/` failing
  "rule not found".
- Phase 0 complete: family shape carried by ADR 327 (with Docker and
  observability amendments), Tier B dual detection by ADR 328, no duplicate
  family ADR; ADR 349 records the router-specific design — thirteen Tier B
  advisory rules (two existing secret rules, six shared router rules, five
  retained backlog rules `ci-image-digest-pinned`, `ci-no-secret-echo`,
  `ci-no-allow-failure`, `ci-protected-deploy`, `ci-provenance`), the
  table-versus-Quick-Selection drift and the seven-tag overlap. Counts
  corrected to thirteen in heading, table (five backlog rows added), Phase 1
  corpus box, Phase 2 boxes, Phase 4 catalog box and notes; gate paths
  corrected to `scripts/__tests__/fixtures/devops-router/`,
  `devops-router-corpus.mjs`, `skills/rule-devops/guardrails/__tests__/`,
  `packages/mcp/core/skills/__tests__/` and
  `scripts/__tests__/fixtures/census.json`; no `typecheck` script
  (`node --check`).
- The table and the Quick Selection contradicting each other is not a typo: it
  is what two hand-written surfaces do. The fix is one source, and until that
  source exists the rule is the only thing keeping them equal.
- The two secret rules are the reason this router is more than a list. They also
  make it the natural home for the redaction statement the observability leaf
  owns at the telemetry level: one rule at the edge, one in the pipeline.
- The area closes with this plan. After it, devops has four leaves a reader can
  reach and a router that lists all four, with `ROUTER_GAPS` empty for devops.
