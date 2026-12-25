# 325: Frontend family shape: thin leaves with served references and one router

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: frontend, angular, react, vue, svelte, solidjs, skills, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The frontend area holds five framework leaves (`rule-frontend-angular`,
`rule-frontend-react`, `rule-frontend-solidjs`, `rule-frontend-svelte`,
`rule-frontend-vue`) under the `rule-frontend` router, plus the workers leaf.
The Angular leaf is 607 lines, owns one guardrail (`angular-no-ngclass`), and
keeps ten auxiliary files under `checklists/`, `knowledge/`, `prompts/` and
`templates/` that no tool or resource reads. Its core rules restate the shared
markup and CSS rules, and its scaffold block is unterminated by the parser
because a heading prefix-matches the end marker.

## Decision

The frontend family shares one shape across the five framework leaves:

- **Thin body, served references.** The leaf body keeps the framework patterns
  and the framework-specific mapping. The long playbooks, file tree detail, CSS
  loading detail, performance material, forms detail and the four auxiliary
  folders (`checklists/`, `knowledge/`, `prompts/`, `templates/`) move under
  `references/` and are served through the existing references resource.
- **Core rules delegate.** The five core rules shared by every framework leaf
  collapse to one pointer at `rule-styleguide-*` owners; the leaf keeps only its
  own framework lines.
- **One owner each.** `rule-styleguide-*` own markup, CSS and accessibility;
  `rule-platform-web` owns performance budgets; `rule-frontend` owns the
  framework choice; the leaves own framework patterns and APIs.
- **Area-level verdicts apply to every leaf.** The CSS Modules decision and the
  scaffold block fix are decided once for the area (ADR 326) and applied to
  every leaf, starting with Angular and React.
- **Reach.** The `rule-frontend` area router lists every leaf; the leaf does not
  re-list the area.

## Consequences

Every frontend leaf becomes navigable with a bounded body and served references.
A shared core rule has one owner instead of five copies, and the same area
decision is not argued again per framework. The rule set per leaf grows around
its existing rule without replacing it (ADR 326).

## What would end this

The references resource is dropped and auxiliary files must be declared inline,
or the owner merges the five framework leaves into fewer skills.

## Alternatives Considered

1. Keep each leaf as a long standalone body (rejected: unread auxiliary files and
   duplicated core rules are the measured problem).
2. Give each framework leaf its own family ADR (rejected: one family shape, five
   applications).
3. Move framework patterns out to references too (rejected: the patterns are
   what a reader loads the leaf for).
