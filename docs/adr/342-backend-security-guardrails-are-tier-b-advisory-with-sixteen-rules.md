# 342: Backend security guardrails are Tier B advisory with sixteen rules

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, security, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-security` inherits the six area rules from `rule-backend`, so it
must not restate them. Its own request-boundary contract needs deterministic
checks for the attacks its five attacker assumptions state without rules:
verify tokens instead of trusting a decode, authorize every route, revoke
sessions on logout, limit authentication endpoints, and name the owners of
strategy/lifecycle sections. The plan retains eleven backlog ids from ADR 129
(`jwt-verify-not-decode`, `jwt-alg-none-banned`, `cookie-security-flags`,
`csrf-state-change`, `auth-log-redaction`, `no-dynamic-code-execution`,
`prototype-pollution-guard`, `ssrf-allowlist`, `body-size-limit`,
`pagination-max-limit`, `env-validation-at-boot`) to implement as extra rules.
The design follows the Tier B pattern (ADR 336 and siblings).

## Decision

`rule-backend-security` owns sixteen Tier B advisory rules with dual detection
(section/table parsing plus injected `fileList`/`ruleIds`), no promotion:

| id                          | label                                                   | Tier |
| --------------------------- | ------------------------------------------------------- | ---- |
| `security-verify-not-parse` | Token verified, never decoded and trusted               | B    |
| `security-authz-per-route`  | Every authenticated route has an authorization decision | B    |
| `security-session-revoked`  | Logout revokes the session record, not only the cookie  | B    |
| `security-rate-limit-auth`  | Authentication endpoints carry a limiter                | B    |
| `security-owner-named`      | Sections name strategy/lifecycle owners                 | B    |
| `jwt-verify-not-decode`     | JWT decoded with no signature verification              | B    |
| `jwt-alg-none-banned`       | `alg: none` or algorithm confusion accepted             | B    |
| `cookie-security-flags`     | Auth cookies missing HttpOnly/Secure/SameSite           | B    |
| `csrf-state-change`         | State-changing route with no CSRF defense               | B    |
| `auth-log-redaction`        | Credentials/tokens logged in auth events                | B    |
| `no-dynamic-code-execution` | `eval`/`new Function`/dynamic require on input          | B    |
| `prototype-pollution-guard` | Unsafe deep merge from user input                       | B    |
| `ssrf-allowlist`            | Outbound URL from user input with no allowlist          | B    |
| `body-size-limit`           | Request body parser without a size limit                | B    |
| `pagination-max-limit`      | Pagination parameter with no maximum                    | B    |
| `env-validation-at-boot`    | Security env vars not validated at boot                 | B    |

All sixteen are deterministic and per-file; none needs a live server. They
stay Tier B advisory with no promotion step; no promotion ADR is written
because the condition never occurs. Boundary comments record the neighbouring
ids: `security-verify-not-parse` (core token trust) vs `jwt-verify-not-decode`
(specific JWT decode API), `security-rate-limit-auth` (auth endpoints) vs
inherited `rate-limiting` (generic API), and `env-validation-at-boot`
(security env vars schema) vs `rule-backend-node`'s
`node-env-validated-at-boot` (process.env use-site reads). Fixtures live under
`scripts/__tests__/fixtures/backend-security/` and corpus pairs in
`backend-security-corpus.mjs` spread into the scores fixture (the plan's
`tests/fixtures/...` and `src/core/...` paths are stale).

## Consequences

The security leaf gains sixteen deterministic checks around its six inherited
area rules without copying HTTP hardening or auth strategy; the eleven backlog
ids close in this plan instead of waiting elsewhere.

## What would end this

The owner moves security rules into `rule-backend` or `rule-platform-auth`, or
promotes a Tier B rule to a blocking gate.

## Alternatives Considered

1. Duplicate the six area rules here (rejected: ADR 335/341 keep one owner).
2. Leave the five attacker assumptions as prose only (rejected: the wrong
   beliefs are exactly what a deterministic rule can catch).
3. Ignore the eleven retained backlog ids (rejected: the standing owner
   decision adds them as extra Tier B rules with fixtures and suites).
