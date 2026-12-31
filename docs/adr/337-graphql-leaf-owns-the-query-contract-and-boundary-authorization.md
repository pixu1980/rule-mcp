# 337: GraphQL leaf owns the query contract and boundary authorization

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, graphql, authorization, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-graphql` is the third backend leaf: 109 lines (the plan re-measures
113 from its earlier snapshot), `inherits: [rule-backend]`, no `guardrails/`,
and five disciplined principles that nothing checks. The family shape is ADR
335 and the Tier B design ADR 336; Fastify and Express adopted them as pointers.
GraphQL is not an HTTP framework leaf: it owns an API query contract (SDL,
resolver boundaries, N+1, query abuse, caching/error contracts), and its
authorization appears in two places — the GraphQL boundary here and per-route
hardening in `rule-backend-security`. The plan asks this ADR to say the
boundary is the contract and the route is the implementation, and to retain
five backlog ids (`gql-depth-limit`, `gql-introspection-prod`,
`gql-batching-limit`, `gql-pagination`, `gql-authz-edges-nodes`).

## Decision

`rule-backend-graphql` adopts ADR 335 and ADR 336 and amends the family reading
for the API-contract leaf:

- **Query contract owner.** `rule-backend` keeps the umbrella and shared HTTP
  hardening (CORS, helmet, input validation, rate limiting, error exposure,
  SQL injection). The GraphQL leaf owns the query contract: schema-first
  design, thin resolvers, DataLoader batching, query depth/complexity limits,
  pagination, introspection policy, caching and operational verification.
- **Authorization boundary.** Authorization at the GraphQL operation/resolver
  boundary is the contract owned here (`graphql-authz-at-boundary`); per-route
  implementation and transport hardening stay with `rule-backend-security`.
  Neither replaces the other.
- **Area rules.** `inherits: [rule-backend]` stays and delivers the six
  backend area rules without copies.
- **Rules.** Nine Tier B advisory rules with dual detection, no promotion:
  four core `graphql-no-n-plus-one`, `graphql-authz-at-boundary`,
  `graphql-query-complexity-limit`, `graphql-owner-named`, plus the five
  retained backlog ids `gql-depth-limit`, `gql-introspection-prod`,
  `gql-batching-limit`, `gql-pagination`, `gql-authz-edges-nodes` implemented
  as extra rules with fixtures, corpus pairs, suites and frontmatter. Boundary
  comments will distinguish `gql-depth-limit` from
  `graphql-query-complexity-limit`, `gql-batching-limit` from
  `graphql-no-n-plus-one`, and `gql-authz-edges-nodes` from
  `graphql-authz-at-boundary`. Fixtures live under
  `scripts/__tests__/fixtures/backend-graphql/` and corpus pairs in
  `backend-graphql-corpus.mjs`; the plan's `tests/fixtures/...` and
  `src/core/...` paths are stale. Phase 3 adds the rule ids to the checklist and
  keeps the leaf small (no trim).

## Consequences

The GraphQL leaf gains nine deterministic checks around its six inherited area
rules without copying HTTP hardening; the authorization contract and its
route-level implementation have an explicit boundary, and the five backlog ids
close in this plan instead of waiting elsewhere.

## What would end this

The owner moves GraphQL under `rule-backend-security`, drops inheritance from
`rule-backend`, or promotes a Tier B rule.

## Alternatives Considered

1. Treat GraphQL as another HTTP framework pointer-only (rejected: the leaf owns
   a query contract, not a middleware chain).
2. Leave authorization only in `rule-backend-security` (rejected: the GraphQL
   resolver boundary is the contract and must be checked there).
3. Ignore the retained backlog ids (rejected: the standing owner decision adds
   them as extra Tier B rules with fixtures and suites).
