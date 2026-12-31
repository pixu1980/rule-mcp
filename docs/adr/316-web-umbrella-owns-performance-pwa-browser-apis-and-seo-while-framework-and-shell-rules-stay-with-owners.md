# 316: Web umbrella owns performance, PWA, browser APIs and SEO while framework and shell rules stay with owners

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, web, umbrella, frontend, boundary, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-platform-web` is 281 lines and duplicates material owned elsewhere:
`rule-frontend` holds a second six-row framework chooser (the same six skills,
different wording), `rule-styleguide-css`/`rule-styleguide-html`/`rule-styleguide-file-tree`
own the markup, CSS and file-tree rules, and bundling, configuration, error
handling, security, accessibility, i18n and design-system sections each have a
real owner. `Zero CSS classes` and `Flex first` appear in ten skills, so the
Core Rules are copied across the whole frontend area rather than only here.
The scaffold block is written under `# Scaffolding: Frontend Project Structure`,
while the scaffold parser extracts `## Project Scaffolding`; the block is never
consumed, and the component-shaped template catalog has no place for a project
skeleton. Eight skills link here, and the router row already describes the
intended shorter identity: "PWA, service workers, offline, performance budgets".

## Decision

`rule-platform-web` becomes a thin umbrella of roughly 80 lines. It owns and
keeps exactly four things:

1. **Performance budgets** - LCP, INP, CLS, TBT, initial bundle and TTI, with the
   tool that measures each one.
2. **PWA and offline** - service worker strategy, manifest, app shell and lazy
   registration.
3. **Browser APIs that replace a dependency** - the house catalog that
   `rule-styleguide-baseline` already cites as owner.
4. **SEO and social metadata** - nothing else in the catalog claims it.

Every other section becomes one line with the owner link. `rule-frontend` owns
the framework choice; the umbrella deletes its framework table and links to it.
`rule-styleguide-css` and `rule-styleguide-html` own the markup and CSS rules;
Core Rules collapse to one pointer line naming both. The remaining owners are
`rule-styleguide-file-tree` (file tree), `rule-toolchain-vite` (code splitting),
`rule-styleguide-configuration` (environment), `rule-backend` and
`rule-devops-observability` (errors), `rule-frontend-*` security sections and
`rule-devops-docker` (security), `rule-devops` and `rule-toolchain-*` (build and
deploy), `rule-styleguide-a11y` (accessibility), `rule-styleguide-i18n`
(internationalization) and `rule-ui-design-system` plus `rule-styleguide-css`
(design system and CSS).

The scaffold block moves into the template catalog as a project-skeleton
template beside the component lookup, consumed by the init flow, with a heading
the parser can read; `rule-frontend-react` moves its scaffold block the same way
or the heading rule keeps flagging it.

The sentence that decides a disputed case: **if the question is how a browser
web app meets a performance budget, works offline as a PWA, uses a built-in
browser API instead of a dependency, or exposes SEO/social metadata, it belongs
to `rule-platform-web`; if it is which framework or UI layer to use, how markup
and CSS are written, where files go, how build/test/deploy works, or how the
accessibility, i18n or design-system rules apply, it belongs to the named
owner.**

## Consequences

The umbrella shrinks from 281 to about 80 lines without losing unique material:
performance budgets, PWA, browser APIs and SEO keep their one source. Framework
choice has one home in `rule-frontend`, and the eight inbound links stay valid
because the four kept sections and owner pointers remain. The duplicated Core
Rules in the other frontend skills are documented by the guardrail and fixed by
a follow-up, not by this plan. The scaffold block becomes a consumed project
template instead of an unread heading.

## What would end this

`rule-frontend` stops owning the framework chooser, or the web umbrella grows a
second copy of a styleguide or toolchain section again.

## Alternatives Considered

1. Keep the 281-line umbrella and accept a second framework chooser (rejected:
   two tables answer the same question with different wording and drift).
2. Move performance budgets and PWA into `rule-frontend` (rejected: the umbrella
   owns browser-platform concerns that apply to every framework, including
   vanilla and static sites).
3. Fix the Core Rules duplication across all ten skills in this plan (rejected:
   the other skills have their own plans; the rule scopes to this skill and
   records the rest as follow-up).
