# rule-backend-nestjs - plan

Status: `done`
Notes: Phase 4 verification green; node closed 12/12 (five NestJS rules; leaf 0 findings, catalog 0). Index row `#74`.

Area: backend, leaf. **93 lines**, one file, no `guardrails/`. It inherits the
router's six rules through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Sections: NestJS architecture, controllers, providers and services, guards and
interceptors, database integration, GraphQL integration, testing.

NestJS has the strongest opinions in this area and therefore the most rules worth
making explicit: a guard is where authorization belongs, a DTO is where
validation belongs, a controller is where neither belongs. The skill states all
three; nothing checks any of them, and the router's six rules never mention a
guard or a DTO.

## The four rules

| id                              | Rejects                                                                            | Tier | Today         |
| ------------------------------- | ---------------------------------------------------------------------------------- | ---- | ------------- |
| `nestjs-authz-in-guard`         | An authorization check inside a controller or service                              | B    | n/a           |
| `nestjs-dto-validation`         | A request body typed without a DTO class or a validation pipe                      | B    | n/a           |
| `nestjs-no-logic-in-controller` | Branching or persistence inside a controller method                                | B    | n/a           |
| `nestjs-owner-named`            | A section delegating pooling, validation or observability without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape; NestJS owns the layering contract,
      the router owns the HTTP hardening.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-nestjs/`: `clean/`, `authz-in-controller/`,
      `body-without-dto/`, `fat-controller/`, each with a one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-backend-nestjs` (four core + backlog `nestjs-validation-pipe`).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-nestjs/guardrails/`: four rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Shape

- [x] The testing section names `rule-devops-testing` for the runner and keeps
      only the NestJS harness (`Test.createTestingModule`).

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-nestjs/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `nestjs-validation-pipe`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Shape                | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: NestJS guardrail suite 10/10; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); NestJS leaf 0 findings and catalog 0 for
  the five rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: NestJS Testing section names
  [rule-devops-testing](../rule-devops-testing/SKILL.md) for the runner, test
  strategy and coverage policy, keeping only the NestJS harness
  (`Test.createTestingModule()` unit, `supertest` e2e); `nestjs-owner-named`
  cleared (leaf 0 findings, catalog 0). Leaf measured 102 lines.
- Phase 2 complete: five Tier B rules in
  `skills/rule-backend-nestjs/guardrails/` (four core + retained backlog
  `nestjs-validation-pipe`) with `_backend-nestjs-source.js`, `index.js` and
  frontmatter listing five while keeping `inherits: [rule-backend]`; boundary
  comments separate `nestjs-dto-validation` (body typed as validated DTO class)
  from `nestjs-validation-pipe` (ValidationPipe registered to enforce it);
  inherited area rules not restated; corpus all five 1.00/1.00; no promotion
  step. Catalog scan: NestJS leaf 1 section `nestjs-owner-named` (`NestJS
Testing`); all other skills 0 findings. Owner finding is a Phase 3 target.
- Phase 1 complete: fixture trees `clean/`, `authz-in-controller/`,
  `body-without-dto/`, `fat-controller/`, `unnamed-owner/`,
  `missing-validation-pipe/` under
  `scripts/__tests__/fixtures/backend-nestjs/` with one-line READMEs; five
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-nestjs-corpus.mjs` for
  four core ids and backlog `nestjs-validation-pipe`, spread into
  `_scores.fixture.mjs`; five red suites fail `rule not found` (tests 5, fail 5) and `_accuracy` reports the five ids invented/missed until Phase 2;
  inherited area rules get no duplicate fixtures.
- Phase 0 complete: ADR 339 adopts ADR 335/336 and amends for the layered
  framework — NestJS leaf owns the layering contract (modules per domain, lean
  controllers route/validate/delegate, providers/services single
  responsibility, guards own authorization `AuthGuard`/`RolesGuard`/`@Roles()`,
  DTO classes + `ValidationPipe` own input validation, interceptors own
  logging/response, TypeORM/MikroORM repositories + migrations, code-first
  GraphQL with DataLoader); router keeps shared HTTP hardening; `inherits:
[rule-backend]` stays with no copies. Five Tier B advisory rules, no
  promotion: four core (`nestjs-authz-in-guard`, `nestjs-dto-validation`,
  `nestjs-no-logic-in-controller`, `nestjs-owner-named`) plus retained backlog
  `nestjs-validation-pipe` as an extra rule with fixtures, corpus pair, suite
  and frontmatter; boundary comments planned for
  `nestjs-dto-validation` vs `nestjs-validation-pipe`. Fixture paths corrected
  to `scripts/__tests__/fixtures/backend-nestjs/` and corpus
  `backend-nestjs-corpus.mjs`; Phase 3 testing section names
  `rule-devops-testing` for runner/coverage and keeps
  `Test.createTestingModule()` harness.
- Guards and DTOs are the two NestJS mechanisms a reader must know, and both are
  statements with no rule behind them. Enforcing them is the difference between a
  skill that describes the framework and one that keeps a codebase inside it.
- `rule-backend-fastify` carries a section titled "NestJS Testing" that belongs
  here in substance and not in name. Fixing it is that leaf's job; recording it
  here keeps the pair in one place.
