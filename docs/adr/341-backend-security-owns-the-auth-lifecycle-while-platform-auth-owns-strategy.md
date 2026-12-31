# 341: Backend security owns the auth lifecycle while platform-auth owns strategy

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, security, authentication, lifecycle, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-security` is the backend area's security leaf: 407 lines,
`inherits: [rule-backend]`, no `guardrails/`. ADR 335 fixed the backend family
shape with `rule-backend` as umbrella/router and HTTP hardening owner. Two
claims collide in the catalog: `rule-platform-auth` owns authentication
strategy and protocols (login strategy, JWT vs session, protocols, MFA
mechanisms), while this leaf's description still claims "the whole of
authentication" including JWT verification, session revocation, logout,
password reset, remembered devices, step-up auth and CSRF. The plan applies
the boundary already decided in the platform-auth plan: strategy and protocols
there, the authentication lifecycle here. This leaf also has sections on
headers, rate limiting, CORS and input validation that restate rules already
inherited from `rule-backend`.

## Decision

`rule-backend-security` adopts ADR 335 and applies the auth boundary:

- **Lifecycle owner.** This leaf owns the authentication/authorization
  lifecycle at the request boundary: verify tokens (never just parse), decide
  authorization per route, revoke sessions on logout/password change, limit
  authentication endpoints, redact auth logs, harden cookies/CSRF state
  changes, validate security env vars at boot, and guard the request surface
  (body limits, pagination caps, SSRF allowlist, prototype pollution, no
  dynamic code execution).
- **Strategy owner.** `rule-platform-auth` owns the authentication strategy and
  protocols: which mechanism to choose, login/session/token protocol design,
  MFA and step-up protocols. The description and body of this leaf point there
  for the choice; Phase 3 removes the whole-auth claim and links
  `rule-platform-auth`.
- **Router hardening stays inherited.** `rule-backend` owns the six area rules
  (`cors-explicit`, `error-exposure`, `helmet-headers`, `input-validation`,
  `rate-limiting`, `sql-injection`); `inherits: [rule-backend]` stays and this
  leaf points at those rule ids in its headers, rate-limit, CORS and validation
  sections instead of restating principles.

## Consequences

One home per fact: lifecycle invariants here, strategy choice in
`rule-platform-auth`, generic HTTP hardening in `rule-backend`. The overlap
disappears before the platform-auth door opens.

## What would end this

The owner merges `rule-platform-security` into `rule-platform-auth`, drops
`inherits: [rule-backend]`, or moves lifecycle controls to the strategy leaf.

## Alternatives Considered

1. Leave both skills claiming all of authentication (rejected: duplicate owners
   drift).
2. Move lifecycle controls into `rule-platform-auth` (rejected: the request
   boundary and its checks belong with the backend security leaf).
3. Copy the six hardening rules here (rejected: ADR 335 keeps one owner).
