# rule-toolchain - best-practice implementation plan

Status: `done`
Notes: Phase 3 verification green; node closed 18/18 (11 rules; 10-child generated route table current; decision tree links checked; docs/19 census current/0 scan). Output convention: one plan per skill at `docs/plans/skills/<area>/<skill>.md`. Index: `docs/plans/skills/README.md`.

Area: toolchain. Order: reverse alphabetical, eleventh skill (the router).

## Evidence base

Read in this session:

- `skills/rule-toolchain/SKILL.md`: four routing tables, a quick selection
  guide, a long "Choosing a formatter and a linter" section with a prescribed
  "rule-mcp default" of Prettier plus ESLint, and two links.
- [ADR 269](../../../adr/269-retire-the-bundler-family-plan-into-the-toolchain-record.md), which records the shared bundler contract owned by this router.
- `docs/plans/skills/ui/rule-ui.md`, the sibling router plan, which proposed
  router-integrity rules owned by that skill.

Problems found:

| Problem                                       | Detail                                                                                              |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| the prescribed default is stale               | it says Prettier plus ESLint while `rule-toolchain-biome` recommends Biome                          |
| the comparison duplicates the tool skills     | a ten-row table restates what the Biome and ESLint skills own                                       |
| webpack still appears                         | the bundler family removed it                                                                       |
| the tables are hand-maintained                | nine children, and `rule-styleguide-configuration` and `rule-styleguide-git` recently left the area |
| the bundler family has no implementation home | the contract exists only as a plan document                                                         |

Local articles: the formatting-tools piece covers Biome, ESLint and husky. It
stays context only; the plan anchors to the tool documentation.

## Decisions

| Question               | Decision                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Role                   | Router plus short comparison guidance, not a rule owner for tool content                     |
| Comparison section     | Brief summary with links to the owning skills                                                |
| Default                | None prescribed; a decision rule instead                                                     |
| Bundler family         | `rule-toolchain` owns the contract; the bundler skills inherit it                            |
| Family guardrails      | Public-variable secrets, dev-server exposure, declared target, declared IO, sourcemap policy |
| Routing table          | Generated from the registry                                                                  |
| Routing quality        | Verified quick guide, a decision tree, cross-references to the styleguides                   |
| Router-integrity rules | Adopt the six shared Tier B advisory router rules (ADR 356); local proposals superseded      |
| Delivery               | Plan only now                                                                                |
| ADR                    | Only when a decision is structural                                                           |

## Workstream A - Role and comparison

1. The router indexes the nine toolchain children and states the area boundary.
2. The comparison section shrinks to a short guide: what a formatter and a
   linter each do, and a link to `rule-toolchain-biome` and
   `rule-toolchain-eslint` for the rules.
3. The "rule-mcp default" disappears. In its place, a decision rule: a new project
   picks one formatter and one linter and enforces them in CI; a project with a
   large ESLint ecosystem keeps it; a project willing to take the one-time
   formatting diff takes Biome.

## Workstream B - The bundler family contract

1. `rule-toolchain` owns the shared rules: public-variable secrets, dev-server
   exposure, declared target, declared entry and output, sourcemap policy.
2. `rule-toolchain-vite`, `rule-toolchain-rspack` and `rule-toolchain-parcel`
   declare `inherits: [rule-toolchain]`, so the family rules reach them once.
3. The `guardrails/index.js` here exports the family rules; ADR 269 is the family
   record behind them.
4. No bundler skill restates a family row; each points here.

## Workstream C - Generated routing table

The five tables become one generated block, written between census markers
from the skill registry and the area map through the existing
`scripts/reports/census/_route-tables` generator (already used by
`rule-process`, `rule`, and the styleguide owner map). A child added to the area
appears without an edit here.

## Workstream D - Routing quality

1. The quick selection guide stays and is checked against the registry.
2. A decision tree covers build tool, lint and format, package manager,
   monorepo, hooks and configuration.
3. Cross-references point at `rule-styleguide-configuration` and
   `rule-styleguide-git`, which left the area and are easy to mis-route.

## Workstream E - Shared router rules

`rule-toolchain` adopts the six shared Tier B advisory router rules owned by
`rule-process` under ADR 356: `router-dead-link`, `router-tool-name`,
`router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
`router-tag-single-owner`. The four local integrity proposals are superseded,
and no Tier A promotion exists.

## Adopted guardrails

Tier B advisory, no promotion.

**Bundler family (already shipped under ADR 269):**
`bundler-no-public-secret`, `bundler-dev-not-exposed`,
`bundler-target-declared`, `bundler-io-declared`,
`bundler-sourcemap-policy`, inherited by Vite, Rspack and Parcel.

**Shared router rules (adopted in Phase 2 under ADR 356):**
`router-dead-link`, `router-tool-name`, `router-child-listed`,
`router-quick-selection`, `router-no-stale-name`, `router-tag-single-owner`.
Fixtures live under `scripts/__tests__/fixtures/toolchain-router/` and corpus
pairs in `scripts/__tests__/fixtures/toolchain-router-corpus.mjs`.

**Superseded local proposals:** `router-link-resolves` ->
`router-dead-link`; `router-child-coverage` -> `router-child-listed`;
`router-use-when` and `router-no-dup-rules` -> the shared router contract;
`toolchain-no-webpack` and `toolchain-no-prescribed-default` are not
implemented as separate ids (the stale webpack mention and default are removed
as prose in Phase 1).

## Assets and templates to ship

- `assets/templates/toolchain-decision-tree.md`.
- A registry-backed routing table generator, shared with the `rule-ui` plan.

## Phases

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-toolchain-biome` (HARD), `rule-toolchain-eslint` (HARD), `rule-toolchain-husky` (HARD), `rule-toolchain-parcel` (HARD), `rule-toolchain-pnpm` (HARD), `rule-toolchain-rspack` (HARD), `rule-toolchain-turborepo` (HARD), `rule-toolchain-vite` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions and scaffolding

- [x] Audit the router and the family contract.
- [x] Interview the owner and record the decisions.
- [x] Create this plan and the index entry.

### Phase 1 - Content

- [x] Replace the four tables with the generated block.
- [x] Shrink the comparison section and remove the stale default.
- [x] Add the decision rule and the decision tree.
- [x] Add the cross-references to the two styleguide skills that left.
- [x] Remove the webpack reference.

### Phase 2 - Family contract and guardrails

- [x] Add `guardrails/index.js` with the five bundler-family rules. Landed 2026-11-06: `skills/rule-toolchain/guardrails/` exports `bundler-no-public-secret`, `bundler-dev-not-exposed`, `bundler-target-declared`, `bundler-io-declared` and `bundler-sourcemap-policy`, each with a labeled corpus pair.
- [x] Add `inherits: [rule-toolchain]` to vite, rspack and parcel. Landed 2026-11-06 in the three SKILL.md frontmatter blocks.
- [x] Adopt the six shared router rules in `rule-toolchain`: fixtures under
      `scripts/__tests__/fixtures/toolchain-router/`, six corpus pairs in
      `scripts/__tests__/fixtures/toolchain-router-corpus.mjs`, six unit suites.
- [x] Update `guardrails:` frontmatter to list all eleven ids equal to the
      exports (five bundler + six shared); Tier B advisory, no promotion.
- [x] Verify the shared rules locally and catalog-wide; the bundler family
      rules stay; local proposal ids remain superseded (ADR 356).
- [x] Record the ADR pointers: ADR 269 (bundler family ownership), ADR 356
      (shared router adoption and superseded ids), census `_route-tables`
      generator for the routing table.

### Phase 3 - Verification

- [x] Test that every toolchain child is reachable from the router.
- [x] Test that every relative link resolves.
- [x] Test that the generated table is current.
- [x] Regenerate `docs/19-guardrails.md` with `pnpm census`.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                     | Class       | Model                     | Why                            |
| ---------------------------------------- | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions and scaffolding      | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Content                        | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 2 - Family contract and guardrails | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Verification                   | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-toolchain/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/guardrails/__tests__/_accuracy.test.mjs
pnpm census && pnpm census:check
pnpm lint
node --check on touched JS (no typecheck script)
```

## Open notes

- Phase 3 complete: route-table/child-coverage suites cover every toolchain child reachable from the generated table; `_corpus` checks every SKILL.md relative link and new `_decision-tree.test.mjs` checks the decision tree's relative links; `_route-tables` idempotence plus `census:check` confirm the generated table is current; `pnpm census` and `census:check` confirm `docs/19-guardrails.md` current; full scan 0 findings for all eleven rules; all tests green.
- Phase 2 complete: `rule-toolchain` adopted the six shared Tier B advisory

router rules beside the five bundler family rules (`_toolchain-source.js`,
six rule files, `index.js`, suites under `skills/rule-toolchain/guardrails/__tests__/`
and corpus `toolchain-router-corpus.mjs`); frontmatter lists 11 ids equal to
exports; no promotion. `router-tag-single-owner` flagged 9 leaf-owned tag
overlaps (`toolchain`, `vite`, `rspack`, `parcel`, `biome`, `eslint`, `pnpm`,
`turborepo`, `husky`); router tags trimmed to `build` and `index`; live scan
now 0 findings. Additional local proposals remain superseded per ADR 356.

- Phase 1 complete: `skills/rule-toolchain/SKILL.md` route table now generated
  by census `_route-tables` between markers (10 children; five old hand tables
  replaced; pre-commit stages the file; test/idempotence added); comparison
  section shrunk and stale Prettier/ESLint default replaced by the decision
  rule linking Biome/ESLint; decision tree added at
  `skills/rule-toolchain/assets/templates/toolchain-decision-tree.md` and
  linked from the body; See also cross-references added to
  `rule-styleguide-configuration` and `rule-styleguide-git`; webpack reference
  removed: the generated table replaced the old Rspack row that carried
  `webpack-compatible`, and the new decision tree says "Existing bundler
  configuration: Rspack" without naming webpack; no rule invented (ADR 356
  supersedes `toolchain-no-webpack`).
- Phase 0 re-measure (2026-12-26) corrected stale evidence:
  - Children/tables: 10 `rule-toolchain-*` children exist (biome, electron,
    eslint, husky, parcel, pnpm, rspack, tauri, turborepo, vite) and all 10 are
    linked across five hand-written tables (Build Tools, Desktop Runtimes,
    Linting & Formatting, Package Management & Monorepo, Configuration & Hooks);
    the plan's "nine children/four tables" is stale. No census route-table
    block exists for this skill yet; the `_route-tables` generator exists and
    Workstream C will add the target in Phase 1.
  - Comparison/default: `## Choosing a formatter and a linter` still carries
    the ten-row comparison table, the prescribed "rule-mcp default: Prettier +
    ESLint" and ADR 018/019 references; Phase 1 still rewrites it to the
    decision rule (Biome/ESLint links, one formatter + one linter in CI).
  - Webpack: one `webpack-compatible` mention remains in the Rspack row; the
    rest of the toolchain references are clean.
  - Cross-references: no link to `rule-styleguide-configuration` or
    `rule-styleguide-git` exists in this router yet; Phase 1 adds them.
  - Bundler family: `skills/rule-toolchain/guardrails/` already exports the
    five `bundler-*` rules with `bundler-corpus.mjs` and unit/corpus suites;
    vite, rspack and parcel carry `inherits: [rule-toolchain]`; ADR 269 records
    the family ownership; ROUTER_GAPS is `{}` with no toolchain entry.
  - Local proposals: the two `toolchain-*` ids and four router-integrity ids
    are superseded by the shared six per ADR 356 (standing owner decision same
    as styleguide); Tier A promotion/severity prerequisite retired.
  - Tags: current router tags overlap leaf tags on `toolchain`, `vite`,
    `rspack`, `parcel`, `biome`, `eslint`, `pnpm`, `turborepo`, `husky` (single
    remaining `build`, `index`); the Phase 2 router-tag rule will flag them
    until trimmed.
  - Paths corrected: docs/15 -> docs/19, verification gates to
    `packages/mcp/...` and `scripts/__tests__/...`, census fixture path,
    fixture/corpus paths `scripts/__tests__/fixtures/toolchain-router/` and
    `toolchain-router-corpus.mjs` (not the ratcheted `guardrail-corpus.mjs`).
- The `rule-ui` plan proposed `ui-router-*` ids owned by `rule-ui`; the shared
  six plus this ADR supersede that proposal; the sibling plan gets the same
  correction when it opens.
- The bundler family rules stay owned by `rule-toolchain` (ADR 269); the shared
  six are adopted under ADR 356 with no promotion.
