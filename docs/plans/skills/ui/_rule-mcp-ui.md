# rule-ui - best-practice implementation plan

Status: `done`
Notes: Phase 4 verification green; node closed 19/19 (6 shared rules; UI-bearing fixture/coverage and broken-link/dead-link tests present; docs/19 census current; scan 0); six shared Tier B router rules adopted (fixtures/corpus/suites/frontmatter; no promotion); tag scan flagged 5 overlaps (ui/frontend/design-system/accessibility/components), router trimmed to interaction-design; local proposals superseded (ADR 357). Output convention: one plan per skill at `docs/plans/skills/<area>/<skill>.md`. Index: `docs/plans/skills/README.md`.

Area: ui. Order: reverse alphabetical, second skill.

## Evidence base

Read in this session:

- `skills/rule-ui/SKILL.md` (74 lines): routing contract with six intents, a
  six-step required workflow, nine non-negotiable UI constraints, an
  architecture checklist, four links.
- `skills/rule-ui-design-system/SKILL.md` (guidance owner for visual design).
- `skills/rule-frontend/SKILL.md` (the sibling router pattern: tables by
  category, cross-cutting section, "when the framework is over-engineering").
- `skills/rule-styleguide-css`, `-html`, `-a11y`, `-naming` guardrail ids, which
  own the constraints `rule-ui` currently restates.

Public standards verified in this session:

- WCAG 2.2 and Quickref, https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/WCAG22/quickref/
- ARIA Authoring Practices Guide, https://www.w3.org/WAI/ARIA/apg/
- W3C Design Tokens Format Module 2025.10, https://tr.designtokens.org/format/
- Open UI, https://open-ui.org/
- Custom Elements Everywhere, https://custom-elements-everywhere.com/
- MDN, `<dialog>` and Popover, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog

Local articles available as supporting reading (no numeric claims enter the
skill):

- `04-frontend/stop-using-divs-for-everything-semantic-html-actually-matters.md`
- `04-frontend/html-dialog-element-you-don-t-need-a-modal-library-anymore.md`
- `04-frontend/web-accessibility-in-5-steps-the-basics-every-dev-keeps-ignoring.md`

## Decisions

| Question          | Decision                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| Role              | Router plus the shared guardrails of the UI area                                               |
| Routing table     | Generated from the skill registry, so it cannot drift                                          |
| Constraints       | The styleguides own them; `rule-ui` indexes them and stops restating them                      |
| Standards         | WCAG 2.2, ARIA APG, DTCG, Open UI, Custom Elements Everywhere, MDN                             |
| Routing quality   | Explicit "use when" description and tags, a decision tree, `rule_tool_detect`, prompt examples |
| Reach             | Broad, with a "See also" to the meta area without duplicating its tables                       |
| Verification      | Links resolve, every UI-bearing child is reachable, no rule duplication                        |
| Guardrails        | The six shared Tier B router rules adopted under ADR 357; local proposals superseded           |
| Guardrail trigger | The router SKILL.md and the generated route-table block                                        |
| Assets            | Decision tree template plus the existing census `_route-tables` generator (ADR 357)            |
| Delivery          | Plan only now                                                                                  |
| ADR               | Only when a decision is structural                                                             |

## Workstream A - Route everything, own nothing

1. **`rule-ui` owns router integrity, not content.** The nine constraints it
   restates today become an index of links: each points at the owning skill
   (`rule-styleguide-css`, `-html`, `-a11y`, `-naming`, `rule-ui-design-system`).
   A rule lives in one place.
2. **Own the shared router rules.** `rule-ui` adopts the six shared Tier B
   advisory router rules owned by `rule-process` (ADR 357): `router-dead-link`,
   `router-tool-name`, `router-child-listed`, `router-quick-selection`,
   `router-no-stale-name`, `router-tag-single-owner`. No content rule moves here
   and no Tier A promotion exists.
3. **Broad reach.** The routing contract covers the design system, the frontend
   frameworks, the meta-frameworks under "See also" (their tables stay in
   `rule-frontend` and `rule-meta`), the UI styleguides and `rule-platform-web`.

## Workstream B - Generated routing table

1. The existing `scripts/reports/census/_route-tables` generator writes the
   route table between census markers in the SKILL.md (ADR 357), the same
   mechanism used by `rule-process`, `rule`, `rule-styleguide` and
   `rule-toolchain`.
2. The generated block carries, per skill: link, tool (`toolOf`), frameworks
   from frontmatter and purpose from the heading suffix; the intent and
   companion guidance stays editorial prose outside the block.
3. `pnpm census` and `census:check` own freshness; no second `prebuild`
   generator is added.

## Workstream C - Unambiguous routing

1. **Description and tags.** The frontmatter description states the "use when"
   case first and keeps the UI vocabulary the search index keys on.
2. **Decision tree.** A short ordered path from the request to the skill, one
   screen, in the same shape as the area quick-selection guides.
3. **`rule_tool_detect`.** When the framework is not stated, the router asks the
   project instead of guessing.
4. **Prompt examples.** A small table of real requests mapped to the skill that
   answers them.

## Workstream D - Standards the router normalizes

The router cites the standard, it does not restate it:

| Standard                               | Owner of the rule                                   |
| -------------------------------------- | --------------------------------------------------- |
| WCAG 2.2 and ARIA APG                  | `rule-styleguide-a11y`                              |
| W3C DTCG Design Tokens                 | `rule-ui-design-system`                             |
| Open UI and Custom Elements Everywhere | removed with ADR 144: neither skill exists any more |
| MDN, `<dialog>` and Popover            | `rule-styleguide-html`                              |

## Adopted guardrails

Tier B advisory, no promotion (ADR 357). `rule-ui` adopts the six shared router
rules owned by `rule-process`: `router-dead-link`, `router-tool-name`,
`router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
`router-tag-single-owner`. Fixtures live under
`scripts/__tests__/fixtures/ui-router/` and corpus pairs in
`scripts/__tests__/fixtures/ui-router-corpus.mjs`.

Superseded local proposals: `ui-router-link-resolves` -> `router-dead-link`;
`ui-router-child-coverage` -> `router-child-listed`; `ui-router-no-dup-rules`
and `ui-router-use-when` -> the shared router contract (not separate ids). The
Tier A promotion and repository-integrity fallback test are retired.

## Assets and templates to ship

- `assets/templates/routing-decision-tree.md`.
- The existing `scripts/reports/census/_route-tables` generator (no new
  `scripts/reports/routing-table`).
- Unit suites and corpus pairs for the six shared rules (no separate
  `tests/docs/router-integrity.test.mjs`).

## Phases

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-ui-design-system` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions and scaffolding

- [x] Audit the router and the sibling routers.
- [x] Verify the public standards.
- [x] Interview the owner and record the decisions.
- [x] Create this plan and the index entry.

### Phase 1 - Content

- [x] Replace the nine restated constraints with the index of owners.
- [x] Write the decision tree, the `rule_tool_detect` step and the prompt
      examples.
- [x] Rewrite the frontmatter description around "use when".
- [x] Add the "See also" to the meta area without copying its tables.

### Phase 2 - Generated table

- [x] Write the routing-table generator and wire it into `prebuild`.
- [x] Add the census markers around the table.
- [x] Confirm `pnpm census` and the docs tests stay green.

### Phase 3 - Guardrails and tests

- [x] Adopt the six shared router rules in `rule-ui`: fixtures under
      `scripts/__tests__/fixtures/ui-router/`, six corpus pairs in
      `scripts/__tests__/fixtures/ui-router-corpus.mjs`, six unit suites under
      `skills/rule-ui/guardrails/__tests__/`.
- [x] `guardrails:` frontmatter lists all six ids equal to the exports; Tier B
      advisory, no promotion.
- [x] Verify the shared rules locally and catalog-wide; the local proposed ids
      stay superseded per ADR 357.
- [x] Trim router tags to the single-owner set after the tag rule reports
      overlaps.
- [x] Record the ADR pointers: ADR 357 for shared rule adoption and the census
      generated table; no separate router-integrity family ADR.

### Phase 4 - Verification

- [x] Add a UI-bearing skill in a fixture and confirm coverage fires.
- [x] Break a relative link in a fixture and confirm the rule fires.
- [x] Regenerate `docs/19-guardrails.md` with `pnpm census`.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                | Class       | Model                     | Why                            |
| ----------------------------------- | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions and scaffolding | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Content                   | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 2 - Generated table           | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 3 - Guardrails and tests      | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 4 - Verification              | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T7-author` - `qwen3.8-max`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-ui/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/guardrails/__tests__/_accuracy.test.mjs
pnpm census && pnpm census:check
pnpm lint
node --check on touched JS (no typecheck script)
```

## Open notes

- Phase 4 complete: fixture tree `scripts/__tests__/fixtures/ui-router/missing-child/`
  plus `_router-child-listed.test.mjs` and its corpus pair confirm a missing UI
  child fires `router-child-listed`; fixture tree `dead-link/` plus
  `_router-dead-link.test.mjs` and its corpus pair confirm a broken relative
  link fires `router-dead-link`; `pnpm census`/`census:check` confirm
  `docs/19-guardrails.md` current; no new tests needed beyond the existing
  coverage. Node closed 19/19.
- Phase 3 complete: `rule-ui` adopted the six shared Tier B advisory router
  rules in `skills/rule-ui/guardrails/` (`_ui-source.js`, six rule files,
  `index.js`, suites under `skills/rule-ui/guardrails/__tests__/`, corpus
  `ui-router-corpus.mjs`, fixtures `scripts/__tests__/fixtures/ui-router/`);
  frontmatter lists all six ids equal to exports; Tier B advisory, no
  promotion; local proposal ids remain superseded per ADR 357.
  `router-tag-single-owner` flagged 5 overlaps (`ui`, `frontend`,
  `design-system`, `accessibility`, `components` — the last also claimed by
  `rule-styleguide-file-tree`); router tags trimmed to `interaction-design`;
  live leaf and catalog scan now 0 findings. ADR pointers recorded: ADR 357
  covers shared rule adoption and the generated table; no separate
  router-integrity ADR.
- Phase 2 complete: added `rule-ui` target to census `_route-tables`
  (prefix `rule-ui-`, one row `rule-ui-design-system`); replaced the hand-written
  six intent rows with the `census:begin:route-table` generated block;
  pre-commit stages `skills/rule-ui/SKILL.md`; generator already lives in census,
  no new generator/prebuild wiring; route-table test extended; census and
  docs/tests green/idempotent. Intent guidance lives in the decision tree asset.
- Phase 1 complete: `## Non-negotiable UI constraints` replaced by
  `## UI constraints and their owners` table pointing at
  `rule-styleguide-css`, `-html`, `-a11y`, `-file-tree`, `-naming` and
  `rule-ui-design-system`; decision tree added at
  `skills/rule-ui/assets/templates/routing-decision-tree.md` with ordered path,
  `rule_tool_detect` step and prompt-example table, linked from
  `## Decision tree and prompt examples`; frontmatter description tightened
  around "Use when..."; See also adds `rule-meta` without copying its tables.
  Body 83 lines.
- Phase 0 re-measure (2026-12-26) corrected stale evidence:
  - Constraints: the nine UI constraints are still restated in
    `## Non-negotiable UI constraints`; owners are spread across
    `rule-styleguide-css` (`no-css-classes`, `no-inline-styles`,
    `external-css`), `rule-styleguide-html` (`semantic-html`,
    `data-part-naming`), `rule-styleguide-a11y` (`a11y-test-required`,
    `a11y-focus-visible`), `rule-ui-design-system` (`ui-reduced-motion`),
    `rule-styleguide-file-tree` (`barrel-file-tree`) and
    `rule-styleguide-naming` (`file-naming`). Phase 1 replaces them with the
    owner index.
  - Routing quality: no decision tree asset, no `rule_tool_detect` step and no
    prompt-example table exist yet; description already starts with "Use when
    designing or implementing user interfaces..." and keeps UI vocabulary;
    See also has no `rule-meta` link (only rule-mcp, ui-design-system,
    frontend, styleguide).
  - Table/generator: `## Routing contract` is hand-written with six intent
    rows and no census markers; the `_route-tables` generator exists but has no
    `rule-ui` target yet; `rule-ui` has one prefix child
    (`rule-ui-design-system`) already linked in the table; `ROUTER_GAPS` is
    `{}` with no ui entry.
  - Tags: router tags `ui`, `frontend`, `design-system`, `accessibility`
    overlap `rule-ui-design-system`; single-owner candidates are
    `components`, `interaction-design`.
  - Guardrails: `skills/rule-ui/` has only `SKILL.md` (no `guardrails/`);
    Phase 3 adopts the six shared rules per ADR 357.
  - Local proposals: all four `ui-router-*` ids are superseded per ADR 357;
    Tier A promotion and repository-integrity fallback test retired.
  - Paths corrected: docs/15 -> docs/19, verification gates to
    `packages/mcp/...`/`scripts/__tests__/...`, fixture/corpus paths
    `scripts/__tests__/fixtures/ui-router/` and `ui-router-corpus.mjs` (not the
    ratcheted `guardrail-corpus.mjs`).
- Markdown guardrails are now the shared six router rules (ADR 357), reading the
  router SKILL.md; no separate markdown engine shape is added.
- The generated table uses the census `_route-tables` mechanism, so "UI-bearing"
  is read from the same area listing as the rest of the catalog.
