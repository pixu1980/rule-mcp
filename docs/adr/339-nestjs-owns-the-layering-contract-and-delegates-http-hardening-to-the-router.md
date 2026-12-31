# 339: NestJS owns the layering contract and delegates HTTP hardening to the router

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, nestjs, layering, validation, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-nestjs` is the next backend leaf: 93 lines,
`inherits: [rule-backend]`, no `guardrails/`. ADR 335 fixed the backend family
shape, ADR 336 the Tier B design, and ADR 337/338 recorded query-contract and
multi-runtime leaves. NestJS is the most opinionated framework in the area and
has a layering contract of its own: modules per domain, lean controllers, DTO
validation, guards for authorization, interceptors for cross-cutting concerns.
The plan asks whether the router should own that contract or the leaf should;
it also retains `nestjs-validation-pipe` and asks Phase 3 to point testing at
`rule-devops-testing`.

## Decision

`rule-backend-nestjs` adopts ADR 335 and ADR 336 and amends the family reading
for the layered framework:

- **Layering contract owner.** `rule-backend` keeps the umbrella and shared
  HTTP hardening (CORS, helmet, input/error exposure, rate limiting,
  parameterized queries). The NestJS leaf owns the layering contract:
  - modules per domain with explicit imports (no monolith, `@Global()`
    sparingly);
  - lean controllers: route, validate, delegate — no business branching or
    persistence;
  - providers/services single responsibility with `@Injectable()`;
  - authorization in guards (`AuthGuard`/`RolesGuard`, `@Roles()`), never in
    controllers or services;
  - input validation in DTO classes (`class-validator`/`class-transformer`)
    with a registered `ValidationPipe`;
  - cross-cutting response/logging in interceptors and DB access through
    TypeORM/MikroORM repositories and migrations, never `synchronize: true` in
    production.
- **Area rules stay inherited, not copied.** `inherits: [rule-backend]` keeps
  the six area rules one owner; Nest middleware/guards/interceptors translate
  their enforcement without copying the rules.
- **Rules.** Five Tier B advisory rules with dual detection, no promotion:
  `nestjs-authz-in-guard`, `nestjs-dto-validation`,
  `nestjs-no-logic-in-controller`, `nestjs-owner-named`, plus the retained
  backlog `nestjs-validation-pipe` as an extra rule with fixtures, corpus pair,
  suite and frontmatter. Boundary comments will distinguish
  `nestjs-dto-validation` (request body typed as a validated DTO class) from
  `nestjs-validation-pipe` (the `ValidationPipe` is registered to enforce it).
  Fixtures live under `scripts/__tests__/fixtures/backend-nestjs/` and corpus
  pairs in `backend-nestjs-corpus.mjs`; the plan's `tests/fixtures/...` and
  `src/core/...` paths are stale.
- **Testing pointer.** Phase 3 makes the testing section name
  `rule-devops-testing` for the runner/coverage policy and keep only the NestJS
  harness (`Test.createTestingModule()`).

## Consequences

The NestJS leaf keeps its strongest framework contract under one owner while the
router keeps HTTP hardening; guards, DTOs and lean controllers become
deterministic advisory checks instead of prose. The retained
`nestjs-validation-pipe` id closes in this plan.

## What would end this

The owner merges NestJS into `rule-backend`, drops inheritance from
`rule-backend`, or moves the layering contract to the router.

## Alternatives Considered

1. Point only at ADR 335/336 like Fastify (rejected: NestJS's layering contract
   is framework-specific and worth recording explicitly).
2. Put guard/DTO/layering rules in `rule-backend` (rejected: they are NestJS
   mechanisms, not backend-wide rules).
3. Ignore the retained `nestjs-validation-pipe` id (rejected: the standing
   owner decision adds it as an extra Tier B rule with fixtures and suite).
