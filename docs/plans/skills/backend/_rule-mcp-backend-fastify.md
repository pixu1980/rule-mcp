# rule-backend-fastify - plan

Status: `done`
Notes: Phase 4 verification green; node closed 13/13 (five Fastify rules; leaf 0 findings, catalog 0). Index row `#77`.

Area: backend, leaf. **81 lines**, the smallest skill in the area, one file, no
`guardrails/`. It inherits the router's six rules through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Sections: fastify architecture, schema validation and serialization, hooks
lifecycle, performance tuning, "NestJS Testing", See also.

### A section that names the wrong framework

The heading at line 71 says **"## NestJS Testing"**. Its three bullets are pure
Fastify:

```
- app.inject() for integration tests (no HTTP server needed)
- @fastify/swagger for contract testing
- Mock plugins in unit tests via fastify-plugin wrapping
```

A copy-paste heading from the NestJS leaf, never corrected. It is the smallest
and clearest defect in this series: the body is right, the label is wrong, and a
reader scanning the section list concludes that the Fastify skill documents
NestJS.

### What it states and nothing checks

| Statement                                                                 | Enforced |
| ------------------------------------------------------------------------- | -------- |
| Every route declares a schema, for validation and for serialization speed | **no**   |
| Encapsulation comes from plugins, not from middleware ordering            | **no**   |
| `app.inject()` is how integration tests avoid a listening server          | **no**   |

## The four rules

| id                                | Rejects                                                                      | Tier | Today         |
| --------------------------------- | ---------------------------------------------------------------------------- | ---- | ------------- |
| `fastify-schema-every-route`      | A route registration with no `schema` block                                  | B    | n/a           |
| `fastify-plugin-encapsulation`    | Shared state or decorators added outside `fastify-plugin`                    | B    | n/a           |
| `fastify-heading-names-framework` | A heading naming another framework (this leaf's own defect)                  | B    | **red**       |
| `fastify-owner-named`             | A section delegating pooling, validation or logging without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape; area rules in the router, framework
      rules in the leaf.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-fastify/`: `clean/`, `schema-less-route/`,
      `unwrapped-plugin/`, `wrong-heading/`, each with a one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-backend-fastify` (including backlog `fastify-route-schema`).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-fastify/guardrails/`: four rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Fix the heading

- [x] "NestJS Testing" becomes "Fastify Testing".
- [x] The benchmark claim ("2-3x faster than Express") cites a benchmark or
      loses the number.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-fastify/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `fastify-route-schema`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Fix the heading      | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: Fastify guardrail suite 10/10; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); Fastify leaf 0 findings and catalog 0 for
  the five rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: heading `NestJS Testing` becomes `Fastify Testing`
  (`fastify-heading-names-framework` cleared); unsupported `Fastest Node.js
HTTP framework - 2-3x faster than Express` claim replaced with schema
  serialization/router guidance telling readers to benchmark their own routes
  with `autocannon` (no unmeasured number); Validation &
  Serialization names `rule-data-validation`, `rule-devops-observability` and
  `rule-data` (`connection-pool`); Performance Tuning names
  `rule-devops-observability`, `rule-data` (`connection-pool`) and
  `rule-backend-security` (`fastify-owner-named` cleared); Fastify leaf 0
  findings, catalog 0.
- Phase 2 complete: five Tier B rules in
  `skills/rule-backend-fastify/guardrails/` (four core + backlog
  `fastify-route-schema`) with `_backend-fastify-source.js`, `index.js` and
  frontmatter listing five while keeping `inherits: [rule-backend]`; boundary
  comments separate `fastify-schema-every-route` (inline shorthand routes) from
  `fastify-route-schema` (`.route({ ... })` objects); inherited area rules not
  restated; corpus all five 1.00/1.00; no promotion step. Catalog scan: Fastify
  leaf 2 rules — `fastify-heading-names-framework` 1 (`## NestJS Testing`
  heading, intentionally left for Phase 3) and `fastify-owner-named` 2 sections
  (`Fastify Schema Validation & Serialization`, `Fastify Performance Tuning`);
  all other skills 0 findings. Both are Phase 3 targets.
- Phase 1 complete: fixture trees `clean/`, `schema-less-route/`,
  `unwrapped-plugin/`, `wrong-heading/`, `unnamed-owner/`,
  `missing-route-schema/` under
  `scripts/__tests__/fixtures/backend-fastify/` with one-line READMEs; five
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-fastify-corpus.mjs`
  for the four core ids and backlog `fastify-route-schema`, spread into
  `_scores.fixture.mjs`; five red suites fail `rule not found` (tests 5, fail 5) and `_accuracy` reports the five ids invented/missed until Phase 2;
  inherited area rules get no duplicate fixtures.
- Phase 0 complete: adopts ADR 335 and ADR 336 with pointers only; Fastify adds
  no family or rule-design divergence — `rule-backend` owns the six area rules
  (`cors-explicit`, `error-exposure`, `helmet-headers`, `input-validation`,
  `rate-limiting`, `sql-injection`) and the Fastify leaf keeps
  `inherits: [rule-backend]` with no copies; one leaf per framework remains.
  Five Tier B advisory rules with dual detection, no promotion: four core
  (`fastify-schema-every-route`, `fastify-plugin-encapsulation`,
  `fastify-heading-names-framework`, `fastify-owner-named`) plus retained
  backlog `fastify-route-schema` as an extra rule with fixtures, corpus pair,
  suite and frontmatter; boundary comments planned between
  `fastify-schema-every-route` and `fastify-route-schema`. Fixture paths
  corrected to `scripts/__tests__/fixtures/backend-fastify/` and corpus
  `backend-fastify-corpus.mjs`; suites under `packages/mcp/core`. Phase 3 fixes
  the `NestJS Testing` heading to `Fastify Testing` and makes the
  `2-3x faster than Express` claim cite a benchmark or drops the number.
- 81 lines with six inherited rules behind it is the best size/coverage ratio in
  the backend area. The plan fixes a heading, adds three rules, and is done.
- `fastify-heading-names-framework` generalizes to any leaf that copies a section
  from a sibling: the heading carries the wrong name and the body does not. A
  catalog-wide check would have found this years earlier.
