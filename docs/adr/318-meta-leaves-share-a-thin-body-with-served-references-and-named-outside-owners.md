# 318: Meta leaves share a thin body with served references and named outside owners

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: meta, astro, next, nuxt, remix, family, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-meta-astro` is the largest skill in the meta area at 524 lines, with ten
auxiliary files (594 lines) under `checklists/`, `knowledge/`, `prompts/` and
`templates/` that no surface reads. Its six Core Rules restate rules the other
meta leaves already point at with one sentence, and three guardrail references
point at `rule-styleguide -> comments.md`, `css.md` and `a11y.md` files that do
not exist because those subjects are separate skills. The leaf does not link the
`rule-meta` dispatcher, and its See-also lists `rule-mcp`, `rule-frontend` and
`rule-styleguide` but no deployment owner. The four meta leaves
(`rule-meta-astro`, `rule-meta-next`, `rule-meta-nuxt`, `rule-meta-remix`) need
one shape so the area does not grow four variants of the same document.

## Decision

All four meta leaves share one family shape:

- **Thin body plus served references.** The body keeps what is framework
  specific: when to use, the rendering model (for Astro the islands model), the
  component pattern, client directives, the store-and-signals mapping and
  pointers. Deep material moves into `references/`, the single served folder; a
  skill's auxiliary folders (`checklists/`, `knowledge/`, `prompts/`,
  `templates/`) move under `references/` keeping their file names, and the
  references surface lists and fetches them. The target body size for Astro is
  about 160 lines.
- **Named outside owners.** `rule-frontend` and `rule-styleguide-*` own markup,
  CSS and components; `rule-platform-web` owns deployment, performance budgets
  and browser-platform rules; `rule-styleguide-a11y` owns the accessibility
  test requirement; `rule-styleguide-comments`, `rule-styleguide-css` and
  `rule-styleguide-a11y` receive the three dangling references. A leaf links
  those owners instead of restating their rules.
- **Reachable by the router.** Every meta leaf links the `rule-meta` dispatcher,
  and the dispatcher lists every leaf. The shared `rule-meta` router plan closes
  the area after its leaves.
- **One family rule set.** The meta leaves share the six Tier B advisory rules
  defined in ADR 319 (`meta-no-duplicate-core-rules`, `meta-router-linked`,
  `meta-owner-named`, `meta-no-stale-file-ref`, `meta-no-stale-skill-id`,
  `meta-scaffold-terminated`); a leaf implements the family set rather than
  inventing a second variant.
- **Delivery cadence.** Failing fixtures first, one commit per phase, and the
  same gates: skill suite, corpora, catalog clean, census, lint, typecheck and
  the scaffold parser check.

For Astro specifically, the ten auxiliary files move under `references/` and
four reference files are added: `file-tree.md`, `css.md`, `barrel.md`,
`performance.md` (the performance section plus the moved 314-line playbook), and
the review kit (`checklists/`, `prompts/`, `templates/`) moves as-is under
`references/`. The body keeps the islands model and pointers; the six copied
Core Rules collapse to one pointer sentence.

## Consequences

The four meta leaves become navigable thin bodies backed by served references,
and every shared rule has one named owner outside the leaf. The Astro leaf stops
duplicating the styleguide rules, its dead file references point at skills that
exist, and the dispatcher can reach and be reached by every leaf. Serving
references adds resources for each leaf once the reference surface is in place;
the Astro plan consumes the surface planned by `rule-platform-desktop` and falls
back to declaring files only if that surface is dropped.

## What would end this

The references surface is dropped and a leaf must declare every auxiliary file
in the body, or the meta area merges the four leaves into one skill instead of a
router with children.

## Alternatives Considered

1. Keep one large meta leaf and leave the other three as they are (rejected: the
   family would have four different shapes and Astro would stay the outlier).
2. Move auxiliary files without serving them (rejected: that repeats the
   `rule-platform-desktop` defect where unread files only change folders).
3. Give each meta leaf its own rule set (rejected: a family with the same
   boundary needs the same six checks and one set of meanings).
