# rule-backend - plan

Status: `done`
Notes: Phase 4 verification green; node closed 16/16 (13 rules; 113 routing prompts exact 91/113 81%, top 110/113 97%; 8 leaf inheritance check; no inherits change). Index row `#79`.

Area: backend, router, planned last in the area (`DEPENDENCIES.md`). Siblings:
the eight leaves (`workers`, `security`, `node`, `nestjs`, `hono`, `graphql`,
`fastify`, `express`). The shared router rules and the route-table generator come
from `rule-process`.

## Why this router matters

Like `rule-data`, it owns the area's safety rules and the leaves inherit them:

```
cors-explicit, error-exposure, helmet-headers, input-validation,
rate-limiting, sql-injection
```

All eight leaves declare `inherits: [rule-backend]` and none of them carries a
copy. It is the largest area using the inheritance model (8 inheritors against
data's 7), and the rules are the HTTP surface every backend shares: headers,
CORS, rate limiting, input validation, error exposure and injection.

## Evidence base (measured 2026-10-21)

`skills/rule-backend/SKILL.md` is **139 lines**: frontmatter with a `guardrails:`
key, a backend-framework table, a database table with four **data-area** rows,
an API and architecture section, "Six ideas that replace memorizing
architectures", "Structuring a backend: the layouts, and when each stops paying",
a Quick Reference, and See also.

| Fact            | State                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------- |
| Children        | 8: express, fastify, nestjs, hono, graphql, node, security, workers                            |
| Table rows      | 12: the 8 children plus **4 rows for `rule-data-*` skills**                                    |
| Quick Selection | none: this router uses a Quick Reference instead                                               |
| Dispatcher rows | 8 of 9: **`rule-backend-workers` is missing**                                                  |
| Own rules       | 6, inherited by 8 leaves                                                                       |
| Tags            | backend, api, server, umbrella, index                                                          |
| Cross-area rows | 4 data rows, which also restate dependency versions                                            |
| Version claims  | "PostgreSQL 16+", "MySQL 8+ / MariaDB 11+" and "MongoDB 7+" appear here **and** in `rule-data` |

### The six ideas and the layouts are the content

`## Six ideas that replace memorizing architectures` and
`## Structuring a backend: the layouts, and when each stops paying` are 80 lines
of the 139 and are the reason this router is more than a list. Nothing else in
the catalog covers them, and no rule can check them. They stay.

### What the router actually lacks

1. **A dispatcher row for `rule-backend-workers`**, the last backend leaf without
   a door.
2. **One pointer instead of four data rows.** The data area lists those skills,
   and its own table is the maintained one. Here they are a third place where the
   version strings can drift.
3. **Tag hygiene**: `umbrella` is this router's own word, `api` and `server` are
   reasonable, and none of them collides with a leaf.

## The thirteen rules

| id                           | Rejects                                                  | Tier | Today                        |
| ---------------------------- | -------------------------------------------------------- | ---- | ---------------------------- |
| `cors-explicit`              | A wildcard CORS origin with credentials                  | B    | existing, keep               |
| `error-exposure`             | A stack trace or internal message returned to the client | B    | existing, keep               |
| `helmet-headers`             | A server with no security headers                        | B    | existing, keep               |
| `input-validation`           | A handler using the raw body without a schema            | B    | existing, keep               |
| `rate-limiting`              | A public endpoint with no limiter                        | B    | existing, keep               |
| `sql-injection`              | A query built by concatenation                           | B    | existing, keep               |
| `router-dead-link`           | A relative link resolving to no `SKILL.md`               | B    | clean                        |
| `router-tool-name`           | A tool name the registry does not know                   | B    | clean                        |
| `router-child-listed`        | A skill under the area with no row                       | B    | clean                        |
| `router-quick-selection`     | A row no short list reaches                              | B    | n/a: no Quick Selection here |
| `router-no-stale-name`       | A reference to a skill that no longer exists             | B    | clean                        |
| `router-tag-single-owner`    | A subject tag claimed by the router and a leaf           | B    | clean                        |
| `backend-no-cross-area-rows` | A row for a skill another area owns                      | B    | **red**: 4 data rows         |

## Phases

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-backend-express` (HARD), `rule-backend-fastify` (HARD), `rule-backend-graphql` (HARD), `rule-backend-hono` (HARD), `rule-backend-nestjs` (HARD), `rule-backend-node` (HARD), `rule-backend-security` (HARD), `rule-backend-workers` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR 335/336 carry the backend family shape: the inheritance pattern, the
      six HTTP rules as the area's safety floor, and Tier B dual detection.
      No duplicate family ADR.
- [x] ADR 347 records the router-specific design: thirteen Tier B advisory
      rules (six HTTP floor, six shared router including `router-tag-single-owner`,
      and `backend-no-cross-area-rows`), reuse of `GUARDRAIL_HELPERS.router`,
      no inheritance change.

### Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/backend-router/`: `clean/`, `cross-area-rows/`,
      `missing-child/`, `tag-overlap/`, each with a one-line `README.md`.
- [x] Thirteen `CORPUS` pairs in `scripts/__tests__/fixtures/backend-router-corpus.mjs`
      bound to `rule-backend`, six of them for the rules it already owns.
- [x] Suites under `skills/rule-backend/guardrails/__tests__/` written and
      watched to fail with "rule not found".

### Phase 2 - The rules

- [x] Register the shared six beside the six existing files.
- [x] `guardrails:` frontmatter lists all thirteen, equal to the exports.
- [x] Green the Phase 1 suites.

### Phase 3 - Finish the area

- [x] Dispatcher row for `rule-backend-workers`.
- [x] The four data rows become one pointer to `rule-data`.
- [x] The version strings leave this table; `rule-data` owns them.
- [x] Table regenerated by the census generator once it exists.

### Phase 4 - Verification

- [x] `packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs`, `_corpus.test.mjs`, `_routing-corpus.test.mjs` suites.
- [x] One routing prompt per leaf: eight requests that name no skill reach the
      eight leaves.
- [x] An inheritance check: every backend leaf declares `inherits: [rule-backend]`.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script (use
      `node --check`).

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Finish the area      | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: `_router-child-coverage`/`_corpus`/`_routing-corpus`
  green; added `scripts/__tests__/fixtures/backend-routing-corpus.mjs` with
  one prompt per backend leaf (express, fastify, graphql, hono, nestjs, node,
  security, workers) wired into `_routing-corpus.test.mjs` — routing now exact
  91/113 (81%) and top-or-alternative 110/113 (97%), floors hold; added
  `skills/rule-backend/guardrails/__tests__/_leaf-inheritance.test.mjs`
  asserting all eight backend leaves declare `inherits: [rule-backend]`;
  census current, lint exit 0, no `typecheck` script (`node --check` ok).
- Phase 3 complete with no edits needed: dispatcher row for
  `rule-backend-workers` already present at `skills/rule/SKILL.md` line 62;
  the four data rows are already the single pointer to `rule-data` in the
  "Two other areas answer two of these questions" section of
  `skills/rule-backend/SKILL.md`, with zero `rule-data-*` rows; no
  version strings remain in the table (grep for `PostgreSQL 16+`,
  `MySQL 8+/MariaDB 11+`, `MongoDB 7+` finds none); census is current. Boxes
  ticked with these verification notes; no invented edits.
- Phase 2 complete: seven new Tier B rules in
  `skills/rule-backend/guardrails/` (`router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`, `backend-no-cross-area-rows`) beside the six
  existing HTTP rules; five shared wrappers reuse
  `GUARDRAIL_HELPERS.router`, `router-tag-single-owner` and
  `backend-no-cross-area-rows` are backend-local; frontmatter lists all
  thirteen ids equal to exports, no `inherits` frontmatter here (leaves keep
  `inherits: [rule-backend]`); corpus all thirteen 1.00/1.00; all Tier B
  advisory, no promotion step. Catalog scan: backend leaf 0 findings, catalog
  0 findings — the four `rule-data-*` rows the plan expected are already
  replaced by the one `rule-data` pointer, so
  `backend-no-cross-area-rows` is clean on the live router and is proven by its
  synthetic corpus.
- Phase 1 complete: fourteen fixture trees under
  `scripts/__tests__/fixtures/backend-router/` (`clean` plus one predicate
  tree per rule for all thirteen); `backend-router-corpus.mjs` has seven
  bad/good pairs for the new rules (the six existing HTTP rules keep their
  pairs in `guardrail-corpus.mjs`, no duplicates — thirteen total for
  `rule-backend`), spread into `_scores.fixture.mjs`; seven red suites under
  `skills/rule-backend/guardrails/__tests__/` failing "rule not found".
- Phase 0 complete: family shape carried by ADR 335 (inheritance pattern and
  six HTTP safety-floor rules) and ADR 336 (Tier B dual detection), no
  duplicate family ADR; ADR 347 records the router-specific design — thirteen
  Tier B advisory rules (six existing HTTP rules, six shared router rules
  including `router-tag-single-owner`, and `backend-no-cross-area-rows`),
  reuse of `GUARDRAIL_HELPERS.router`, no inheritance change. Counts corrected
  to thirteen in the heading, Phase 1 corpus box, Phase 2 frontmatter box and
  notes; gate paths corrected to `scripts/__tests__/fixtures/backend-router/`,
  `backend-router-corpus.mjs`, `packages/mcp/core/skills/__tests__/` and
  `scripts/__tests__/fixtures/census.json`; no `typecheck` script
  (`node --check`).
- Thirteen rules on one router sounds like a lot until six of them are the
  HTTP safety floor every backend shares and four are why the area works. The metric
  that matters is statements with nothing behind them, and after this plan the
  backend area has none.
- `router-quick-selection` is registered among the thirteen even though the
  current router body has no Quick Selection section; its corpus uses synthetic
  router content and it stays quiet until a quick list exists.
- The six ideas and the layouts sections are the best prose in the backend area
  and the only part no rule can hold. Keeping them is what stops the router from
  becoming a table.
