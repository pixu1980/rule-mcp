---
name: rule-platform-auth
description: >-
  Choose the right authentication strategy for a web app. Covers server-side sessions vs JWTs, OAuth 2.0/2.1 + OIDC, passkeys/WebAuthn, managed providers, CSRF/XSS hardening, token storage, and a decision matrix by app archetype; links rule-backend-security for the credential lifecycle.
tags:
  - "platform"
  - "auth"
  - "security"
frameworks: [auth, sessions, jwt, oauth, passkeys]
reviewed: 2026-12-25
guardrails:
  - auth-dated-claims
  - auth-matrix-single-source
  - auth-no-duplicate-security-rules
  - auth-no-stale-skill-id
  - auth-owner-named
  - auth-reachable
---

# rule-platform-auth - Authentication Strategy for Web Apps

This skill helps you choose the **right authentication strategy** for your app's shape - not the one a tutorial cargo-culted. It covers the decision framework, implementation patterns, and the production failure modes that backend logs miss.

---

## The Core Framing: Where State Lives vs How It Travels

**These are two orthogonal axes.** Conflating them is why teams adopt JWTs they don't need.

| Axis               | Question                        | Options                                      |
| ------------------ | ------------------------------- | -------------------------------------------- |
| **State location** | Where does auth state live?     | **Server** (sessions) or **Client** (tokens) |
| **Transport**      | How does the credential travel? | **Cookie** or **Authorization header**       |

- A **session** is stateful: server stores the record, client holds an opaque ID - the _hotel keycard_ model
- A **JWT** is stateless: claims are self-contained and signed - the _digital passport_ model
- You can deliver **either** over a cookie or the `Authorization` header. Cookies and headers are transport; sessions and tokens are architecture.

---

## Sessions vs JWTs: The Comparison

| Criterion              | Server-side sessions            | JWT / self-contained tokens                    |
| ---------------------- | ------------------------------- | ---------------------------------------------- |
| Where state lives      | Server (store)                  | Client (signed token)                          |
| Credential lifecycle   | Owned by rule-backend-security  | Owned by rule-backend-security                 |
| Scaling                | Needs shared store (e.g. Redis) | Stateless; no per-request lookup               |
| Credential size        | ~32-byte opaque ID              | Often 800+ bytes of claims per request         |
| Primary attack surface | **CSRF** (cookies auto-sent)    | **XSS** (token theft from JS-readable storage) |
| Best fit               | Server-rendered monolith        | API-first, SPA, mobile, microservices          |

> The size contrast in one line: a session cookie carries ~32 bytes and requires a lookup; a JWT carries claims inline (often 800+ bytes on every request) and skips the lookup. You're trading bandwidth and lifecycle behaviour for a store.

---

> **Boundary:** this skill owns strategy, protocols, passkeys and credential storage. `rule-backend-security` owns verification, revocation, logout, password reset, remembered devices and step-up.

---

## Decision Matrix by App Archetype

| App archetype                            | Start with                                                        | Add when needed                          |
| ---------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------- |
| **Server-rendered monolith**             | Server-side sessions (HttpOnly cookie)                            | OIDC for social login; passkeys opt-in   |
| **SPA / mobile / API backend**           | Short-lived access tokens + refresh rotation, in HttpOnly cookies | OIDC for third-party identity            |
| **Needs social login or enterprise SSO** | OAuth 2.0 + OIDC (target 2.1 profile)                             | Sessions or tokens for your own surfaces |
| **Auth isn't your product**              | Managed provider (Auth0/Clerk/Supabase/WorkOS/Stytch)             | - it already bundles the rest            |
| **High-security / consumer-facing**      | Any base above + passkeys                                         | Recovery flow designed up front          |

## Guards & Best Practices

### Credential Storage

- ✅ Store tokens in `HttpOnly`, `Secure`, `SameSite` cookies
- ✅ Hash passwords with **Argon2id** - never bcrypt for new projects
- ✅ Regenerate session IDs on login (prevent session fixation)
- ❌ Never store JWTs in `localStorage` or `sessionStorage`
- ❌ Never embed sensitive data in session IDs

### JWT Hygiene

- ✅ Pin the algorithm: `algorithms: ['RS256']` - never accept `"none"`
- ✅ Short access-token TTL (15 minutes) + refresh rotation
- ✅ Include `jti` (unique ID) for potential deny-listing
- ✅ Detect refresh-token reuse -> invalidate entire family
- ❌ Never accept tokens without `exp` claim
- ❌ Never use symmetric keys (HS256) for access tokens in distributed systems

### OAuth / OIDC

- ✅ Authorization Code + PKCE for **all** clients
- ✅ Exact redirect-URI matching (no wildcards)
- ✅ Validate `state` parameter against stored value
- ❌ Never use Implicit grant or Resource Owner Password Credentials
- ❌ Never skip PKCE - even for confidential clients

### Passkeys

- ✅ Offer as opt-in upgrade, not the only door
- ✅ Allow multiple passkeys per account
- ✅ Design recovery flow before launch (recovery codes)
- ❌ Don't require passkeys without a fallback

### Sessions

- ✅ Shared store (Redis) for multi-instance deployments
- ✅ Absolute + idle timeouts
- ✅ CSRF token with constant-time comparison
- ❌ Don't use the default session cookie name

---

## Quick Reference

```
┌───────────────────────────────────────────────────────────────────────┐
│  rule-platform-auth - Authentication Strategy                         |
│                                                                       │
│  The two axes:                                                        │
│   State:  Sessions (server)  vs  JWTs (client)                        │
│   Transport:  Cookies  vs  Authorization header                       │
│                                                                       │
│  Decision by archetype:                                               │
│   Monolith     -> Server-side sessions + HttpOnly cookies              │
│   SPA/API      -> JWTs with refresh rotation, HttpOnly cookies         │
│   Social/SSO   -> OAuth 2.1 + OIDC                                     │
│   Not-product  -> Managed provider (Auth0/Clerk/Supabase)              │
│   High-sec     -> Any base + passkeys (opt-in, with recovery)          │
│                                                                       │
│  Golden rules:                                                        │
│   ✅ Tokens in HttpOnly cookies - NEVER localStorage                  │
│   ✅ Argon2id for passwords                                           │
│   ✅ PKCE for all OAuth flows                                         │
│   ✅ Refresh-token rotation + reuse detection                         │
│   ✅ Design recovery before launch (passkeys)                         │
│                                                                       │
│  Anti-patterns:                                                       │
│   ❌ JWTs in localStorage                                             │
│   ❌ JWTs without a stateless-scaling reason                          │
│   ❌ OAuth for MVP with first-party login only                        │
│   ❌ Passkeys without a password fallback                             │
│   ❌ "none" algorithm in JWT checks                                    │
└───────────────────────────────────────────────────────────────────────┘
```

---

## Reference files

- [sessions.md](references/sessions.md) - session implementation pattern, session ID rules, trade-offs, Argon2
- [jwt.md](references/jwt.md) - token implementation pattern, refresh rotation, token storage rules
- [oauth-oidc.md](references/oauth-oidc.md) - the standard, when OAuth is overkill, authorization code + PKCE
- [passkeys.md](references/passkeys.md) - why passkeys, current support, enrollment, authentication, recovery
- [providers.md](references/providers.md) - build versus buy, the common hybrid architecture
- [csrf.md](references/csrf.md) - CSRF protection and the double-submit cookie pattern for SPAs
- [ux-failures.md](references/ux-failures.md) - failure modes backend logs miss

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-backend-security](../rule-backend-security/SKILL.md) - credential lifecycle owner (verification, revocation, logout, password reset, step-up, remembered devices)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP CSRF Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [RFC 9700 - OAuth 2.0 Security BCP](https://datatracker.ietf.org/doc/rfc9700/)
- [OAuth 2.1 draft](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/)
- [SimpleWebAuthn](https://simplewebauthn.dev/)
