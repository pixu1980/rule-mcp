# 350: Frontend router owns eleven Tier B guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: frontend, router, guardrails, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 325 (with the cross-framework and Svelte `<style>` amendments) records the
frontend family shape: thin leaves with served references, framework and
cross-framework leaves under the `rule-frontend` router, and `rule-meta` owning
the four meta-framework rows. ADR 326 records the Tier B advisory dual-detection
rule design. The `rule-frontend` router has no guardrails folder today, carries
the four `rule-meta-*` rows as its own and repeats them in its Quick Selection,
overlaps leaf subject tags (`react`, `vue`, `angular`, `svelte`, `solidjs`,
`astro`) and leaves six retained area backlog ids unregistered.

## Decision

`rule-frontend` owns eleven Tier B advisory guardrails, no promotion:

- **Six shared router rules.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`. Generic checks reuse
  `GUARDRAIL_HELPERS.router`; `router-quick-selection` checks table and Quick
  Selection agreement, `router-tag-single-owner` flags the six framework
  subject tags until Phase 3 trims the router tags to `frontend`, `ui`,
  `index`.
- **One cross-area boundary rule.** `frontend-no-cross-area-rows` rejects the
  four `rule-meta-*` rows and Quick Selection lines that belong to `rule-meta`;
  the frontend router may point at `rule-meta` instead of maintaining a second
  table. The four rows are red until Phase 3 replaces them with one pointer.
- **Four retained backlog rules.** `xss-sink-sanitized` (an HTML sink such as
  `innerHTML`/`dangerouslySetInnerHTML`/`v-html` assigned without sanitization),
  `fe-list-key` (a rendered list with no stable key), `fe-effect-cleanup` (an
  effect or subscription registered with no cleanup), `ce-valid` (a custom
  element definition with an invalid tag name or missing lifecycle contract)
  ship as extra Tier B advisory rules with fixtures, corpus pairs and suites.
- **Eleven total and paths.** Fixtures live under
  `scripts/__tests__/fixtures/frontend-router/` and corpus pairs in
  `scripts/__tests__/fixtures/frontend-router-corpus.mjs`, not the ratcheted
  `guardrail-corpus.mjs`; the plan's `tests/fixtures/...` and `src/core/...`
  paths are stale.

## Consequences

The frontend router gains a checked guardrail set for the first time: routing
hygiene, the cross-area boundary, and four frontend failure-mode checks. The
meta-row drift and six tag overlaps become enforceable reds paid down in
Phase 3, while `rule-meta` remains the one owner of the meta-framework rows.

## What would end this

The owner moves the shared router checks into `rule-process`, lets the router
keep the meta rows as prose, or retires a retained backlog rule.

## Alternatives Considered

1. Keep the four `rule-meta-*` rows in the frontend router (rejected: two
   tables drift and `rule-meta` is the maintained one).
2. Skip the four retained backlog rules (rejected: the standing owner decision
   implements every retained backlog id as Tier B).
3. Put the backlog checks in `rule-meta` (rejected: XSS sinks, list keys,
   effect cleanup and custom elements are frontend-wide, not meta-framework
   specific).
