# 335: Backend family shape: one router, framework leaves inherit area guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, express, family, skills, guardrails, routing, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Stage 8 opens the backend area with `rule-backend-express`, a 153-line
standalone leaf declaring `inherits: [rule-backend]`, no `guardrails/` and one
section labeled `(from rule-backend)` in its heading. `rule-backend` routes
requests across Express, Fastify, NestJS, Hono, Node, GraphQL, security and
workers, and already owns six area guardrails (`cors-explicit`,
`error-exposure`, `helmet-headers`, `input-validation`, `rate-limiting`,
`sql-injection`). The area needs a family shape before its first leaf grows a
rule set, otherwise each framework leaf copies hardening rules or redefines
what the umbrella owns.

## Decision

The backend family has one shape:

- **The router owns HTTP hardening and routes questions.** `rule-backend` is
  the umbrella: it routes to the framework, runtime, protocol and hardening
  leaves, summarizes layouts, and owns the six area guardrails. Hardening rules
  stay in the router.
- **Leaves inherit the area rules.** Every backend leaf keeps
  `inherits: [rule-backend]` and never copies `cors-explicit`,
  `error-exposure`, `helmet-headers`, `input-validation`, `rate-limiting` or
  `sql-injection`. A leaf adds only the framework or runtime contract its
  framework cannot express at the router level.
- **One leaf per framework or runtime.** Express, Fastify, NestJS, Hono, Node,
  GraphQL, security and workers stay separate leaves; there is no new leaf per
  feature and no second backend umbrella. `rule-backend-express` owns the
  Express middleware contract (pipeline order, error handler, async error
  forwarding, graceful shutdown, sync I/O in handlers); the router owns layout
  and HTTP hardening, and the leaf points at the router's layout section
  instead of restating it.
- **Label inherited material.** Sections borrowed from the router name their
  source in the heading (the existing `(from rule-backend)` convention) rather
  than repeating the layout prose.

## Consequences

The first backend leaf gains framework rules without duplicating the six
hardening rules; later framework leaves can follow the same inheritance and
label contract. The router stays the one place for HTTP hardening and the
leaves stay the place for framework behavior.

## What would end this

The backend area splits into multiple umbrellas, or leaves stop inheriting
`rule-backend` and own their hardening copies.

## Alternatives Considered

1. Copy the six hardening rules into each framework leaf (rejected: one owner
   in the router and inheritance already works at runtime).
2. Put Express middleware rules in `rule-backend` itself (rejected: middleware
   order and async error forwarding are Express contracts, not backend-wide
   rules).
3. Create one backend leaf per feature (rejected: leaves own frameworks and
   runtimes, not individual features).
