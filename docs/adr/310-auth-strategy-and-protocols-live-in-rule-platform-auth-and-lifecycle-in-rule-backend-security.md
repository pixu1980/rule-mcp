# 310: Auth strategy and protocols live in rule-platform-auth and lifecycle in rule-backend-security

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, auth, security, boundary, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-platform-auth` is a 675-line skill with no router row, no dispatcher row
and a platform description that never names auth. Its content overlaps
`rule-backend-security`, whose description claims "the authentication lifecycle:
JWT verification, session revocation, logout, password reset, remembered
devices, step-up auth, and CSRF" and carries the `authentication` tag. Both
skills cover JWT, CSRF, `HttpOnly` and `SameSite`; `rule-platform-auth` also
owns OAuth flows, Argon2 and passkeys. A reader cannot tell which skill decides
a disputed question.

## Decision

`rule-platform-auth` owns **strategy and protocols**. It decides which
credential model and protocol a web app should adopt: server-side sessions versus
JWTs, OAuth 2.0/2.1 and OIDC flows, passkeys and WebAuthn, managed provider
choice, password hashing with Argon2, and the storage shape for the chosen
credential (`HttpOnly`/`Secure`/`SameSite` flags, token storage and the
double-submit CSRF pattern for SPAs).

`rule-backend-security` owns the **lifecycle and server-side enforcement** of
credentials after they are issued: JWT verification and trust, revocation,
logout, password reset, remembered devices, step-up authentication, session
assumptions and server checks. Its description stops claiming the whole of auth
and links here for the choice and the protocols.

The sentence that decides a disputed case: **if the question is which mechanism,
protocol or storage shape to choose, it belongs to `rule-platform-auth`; if it is
what happens to an existing credential or how the server enforces it, it belongs
to `rule-backend-security`.** Both skills link the other, and neither restates
the other's rules; the `auth-no-duplicate-security-rules` guardrail enforces the
split.

## Consequences

The two skills lose duplicated paragraphs and gain a link, and the owner of a
CSRF, JWT or cookie-flag point is explicit. `rule-platform-auth` keeps its
passkeys, OAuth and Argon2 depth; `rule-backend-security` keeps verification,
revocation, logout, reset, step-up and enforcement. Opening the auth skill's
doors (router row, dispatcher row, description) happens in the auth plan; the
backend-security description change follows the same boundary. A future auth
rule is added to exactly one skill according to the disputed-case sentence.

## What would end this

A single skill absorbs both strategy and lifecycle, or the owner moves
verification and revocation into `rule-platform-auth` and retires the backend
split.

## Alternatives Considered

1. Merge `rule-platform-auth` into `rule-backend-security` (rejected: the auth
   skill is strategy and protocol depth with 675 lines; the backend skill is a
   lifecycle and enforcement contract for many backend topics).
2. Leave the overlap undecided (rejected: both skills already claim JWT, CSRF
   and cookie flags, which is how the current duplicate rules appeared).
3. Give CSRF entirely to auth and JWT entirely to security (rejected: the
   disputed-case sentence must decide both choice and enforcement consistently;
   choice belongs to auth, enforcement to security).
