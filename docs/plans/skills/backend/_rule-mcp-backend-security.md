# rule-backend-security - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (sixteen security rules; leaf 0 findings, catalog 0). Index row `#72`.

Area: backend, leaf and the area's security owner. **425 lines**, one file, no
`guardrails/`. It inherits the router's six rules through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Shape: `# Security Basics`, then eight numbered hardening steps - environment
files, container hardening, dependency hygiene, HTTP security headers, rate
limiting, CORS, pipeline secrets, input validation - then "where each item
applies", then five named attacker assumptions with the correction for each.

That last part is the best writing in the backend area:

```
- A correct password proves the right person is present
- Rate limiting one IP address stops credential attacks
- A JWT is trustworthy because it decoded: verify, do not just parse
- Logout ends the session everywhere
- An authenticated session is strong enough for every action
```

Five beliefs, stated as the attacker sees them, then corrected. Each one is a
candidate for a rule and none has one.

### The boundary with `rule-platform-auth`, already decided and not applied

The `rule-platform-auth` plan (ADR line in that plan) decided: **strategy and
protocols there, the authentication lifecycle here**. This leaf's description
still claims the whole of authentication ("the authentication lifecycle: JWT
verification, session revocation, logout, password reset, remembered devices,
step-up auth, and CSRF"), and `rule-platform-auth` covers sessions, JWT and CSRF
too. Neither has been edited yet, so both still claim it. This plan applies the
decision on this side.

### Overlap with the router

The router owns `helmet-headers`, `cors-explicit`, `rate-limiting`,
`input-validation`, `error-exposure` and `sql-injection`. This leaf has sections
on headers, rate limiting, CORS and input validation: the same subjects, one
level down. The rules exist; the prose should point at them.

## The five rules

| id                          | Rejects                                                                             | Tier | Today   |
| --------------------------- | ----------------------------------------------------------------------------------- | ---- | ------- |
| `security-verify-not-parse` | A token decoded and trusted with no signature check                                 | B    | n/a     |
| `security-authz-per-route`  | A route with authentication but no authorization decision                           | B    | n/a     |
| `security-session-revoked`  | A logout that clears the cookie and leaves the session record                       | B    | n/a     |
| `security-rate-limit-auth`  | An authentication endpoint with no limiter (inherited rule covers the generic case) | B    | n/a     |
| `security-owner-named`      | A section that keeps the auth strategy instead of pointing at `rule-platform-auth`  | B    | **red** |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-platform-auth` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape, and the auth boundary applied: this
      leaf keeps the lifecycle, `rule-platform-auth` keeps the strategy.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-security/`: `clean/`, `parse-without-verify/`,
      `authn-without-authz/`, `logout-cookie-only/`, each with a one-line
      `README.md`.
- [x] Sixteen `CORPUS` pairs bound to `rule-backend-security` (five core + eleven backlog ids).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-security/guardrails/`: five rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Apply the boundary

- [x] The description stops claiming the whole of auth; it names the lifecycle
      and links `rule-platform-auth` for the choice.
- [x] The header, rate-limit, CORS and validation sections point at the
      inherited rule ids instead of restating the principles.
- [x] The five attacker assumptions gain their rule ids, so a reader can run
      them.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-security/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `jwt-verify-not-decode`, `jwt-alg-none-banned`, `cookie-security-flags`, `csrf-state-change`, `auth-log-redaction`, `no-dynamic-code-execution`, `prototype-pollution-guard`, `ssrf-allowlist`, `body-size-limit`, `pagination-max-limit`, `env-validation-at-boot`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Apply the boundary   | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: Backend security guardrail suite 32/32; corpus/routing/
  router-child 11/11 (routing 80/101 and 98/101); Backend security leaf 0
  findings and catalog 0 for the sixteen rules; census current, lint exit 0
  and `node --check` ok; no `typecheck` script exists.
- Phase 3 complete: description says hardening + credential lifecycle and
  points at `rule-platform-auth` for strategy; HTTP headers point at inherited
  `helmet-headers`, rate limiting at `rate-limiting` + `security-rate-limit-auth`,
  CORS at `cors-explicit`, input validation at `input-validation` +
  `rule-data-validation` + `error-exposure`; the five attacker assumptions
  (password belief, IP rate limit, JWT decoded, logout, authenticated session)
  now name `security-rate-limit-auth`, `security-verify-not-parse`,
  `jwt-verify-not-decode`, `jwt-alg-none-banned`, `security-session-revoked`,
  `security-authz-per-route`; strategy sections `Authentication and
authorization` and `JWTs` name `rule-platform-auth`/rule ids
  (`security-owner-named` cleared). Security leaf 443 lines; leaf 0 findings,
  catalog 0.
- Phase 2 complete: sixteen Tier B rules in
  `skills/rule-backend-security/guardrails/` (five core + eleven retained
  backlog ids) with `_backend-security-source.js`, `index.js` and frontmatter
  listing sixteen while keeping `inherits: [rule-backend]`; boundary comments
  separate `security-verify-not-parse` (generic decode helpers) from
  `jwt-verify-not-decode` (`jwt.decode`), `security-rate-limit-auth` (auth
  endpoints) from inherited `rate-limiting` (generic API), and
  `env-validation-at-boot` (security env schema) from
  `rule-backend-node`'s `node-env-validated-at-boot`; inherited area rules not
  restated; corpus all sixteen 1.00/1.00; no promotion step. Catalog scan:
  Backend security leaf 2 sections `security-owner-named` (`Authentication and
authorization`, `JWTs`); all other skills 0 findings. Owner findings are a
  Phase 3 target.
- Phase 1 complete: fixture trees `clean/`, `parse-without-verify/`,
  `authn-without-authz/`, `logout-cookie-only/`, `missing-auth-rate-limit/`,
  `unnamed-owner/`, `jwt-decode-without-verify/`, `jwt-alg-none/`,
  `insecure-cookie-flags/`, `csrf-missing/`, `auth-log-secret/`,
  `dynamic-code-exec/`, `prototype-pollution/`, `ssrf-no-allowlist/`,
  `body-no-limit/`, `pagination-no-max/`, `env-no-schema/` under
  `scripts/__tests__/fixtures/backend-security/` with one-line READMEs; sixteen
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-security-corpus.mjs`
  for five core ids and eleven backlog ids, spread into `_scores.fixture.mjs`;
  sixteen red suites fail `rule not found` (tests 16, fail 16) and `_accuracy`
  reports the sixteen ids invented/missed until Phase 2; inherited area rules
  get no duplicate fixtures.
- Phase 0 complete: ADR 341 adopts ADR 335 and applies the auth boundary —
  `rule-backend-security` owns the request-boundary lifecycle (verify tokens,
  per-route authz, session revocation, auth rate limiting, auth log redaction,
  cookie/CSRF hardening, security env validation, body/pagination/SSRF/proto/
  dynamic-code guards); `rule-platform-auth` owns authentication strategy and
  protocols; `rule-backend` keeps the six inherited HTTP hardening rules
  (`cors-explicit`, `error-exposure`, `helmet-headers`, `input-validation`,
  `rate-limiting`, `sql-injection`) and `inherits: [rule-backend]` stays with no
  copies; Phase 3 aligns description and points sections at inherited rule ids.
  ADR 342 records sixteen Tier B advisory rules with dual detection and no
  promotion: five core (`security-verify-not-parse`, `security-authz-per-route`,
  `security-session-revoked`, `security-rate-limit-auth`,
  `security-owner-named`) plus eleven retained backlog ids
  (`jwt-verify-not-decode`, `jwt-alg-none-banned`, `cookie-security-flags`,
  `csrf-state-change`, `auth-log-redaction`, `no-dynamic-code-execution`,
  `prototype-pollution-guard`, `ssrf-allowlist`, `body-size-limit`,
  `pagination-max-limit`, `env-validation-at-boot`) with fixtures, corpus pairs,
  suites and frontmatter; boundary comments planned for
  `security-verify-not-parse` vs `jwt-verify-not-decode`,
  `security-rate-limit-auth` vs inherited `rate-limiting`, and
  `env-validation-at-boot` vs `rule-backend-node`'s
  `node-env-validated-at-boot`. Fixture paths corrected to
  `scripts/__tests__/fixtures/backend-security/` and corpus
  `backend-security-corpus.mjs`; Phase 1 corpus count corrected to sixteen.
- The attacker-assumptions section is the model for how a security skill should
  read: the wrong belief first, the correction second, the rule third. Today the
  third step is missing on all five.
- Two skills claiming the same subject is not a routing bug yet, because
  `rule-platform-auth` has no door (its own plan fixes that). Applying the
  boundary here removes the collision before the door opens.
- `security-verify-not-parse` is the highest-value rule in the area: a decoded
  JWT is the most common false sense of security in Node services.
