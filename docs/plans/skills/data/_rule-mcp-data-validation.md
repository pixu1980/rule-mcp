# rule-data-validation - best-practice implementation plan

Status: `done`
Notes: Phase 3 verification green (vectors, IBAN mod-97, Luhn, mocked VIES, census docs/19 regenerated/current); node closed 15/15. Index row `#62`.

Area: data. Order: after the move from styleguide (ADR 136).

## Evaluation outcome

The skill moved from `styleguide` to `data`, and the reason is worth recording
because the area is derived from the directory name and a future reader will ask
why a validation skill sits under data.

- The content is data shape and country formats, not code style.
- The same values are validated in a client form, sent to the API and stored,
  so the data area is the umbrella that already covers where those values go.
- No new area and no router: `rule-data` lists the skill as a child.
- The data area description was broadened to "Databases and storage, and the
  shape and validation of the data that reaches them", which is the one
  hand-written line the derived areas cannot produce.

## Evidence base

Read in this session:

- `skills/rule-data-validation/SKILL.md`: email, phone, VAT, postal code, tax ID,
  address, entity validation by country, and library integration with Zod, Joi,
  Yup and class-validator.
- `skills/rule-data/SKILL.md`, which now indexes the skill.
- `skills/rule-backend-security/SKILL.md`, the owner of validation at the
  request boundary.

Local articles found (context only):

- `01-ai-coding-agents/validation-fixed-half-of-my-tool-call-errors.md` - a
  Zod schema over tool-call input; the AI side of the same practice.
- `05-backend-apis/9-node-js-packages-that-save-you-hours.md` and
  `the-most-useful-node-js-packages-nobody-talks-about.md` - Zod sections.
- `05-backend-apis/nestjs-12-goes-esm-without-forcing-your-app-to-follow.md` -
  class-validator versus Standard Schema.
- `04-frontend/htmx-the-argument-that-most-web-apps-never-needed-a-javascript-framework.md` -
  the cost of defining the validation once for the client and once for the
  server.

Standards to anchor (each section cites its own):

| Domain        | Standard                                             |
| ------------- | ---------------------------------------------------- |
| Phone         | ITU-T E.164                                          |
| Country codes | ISO 3166-1 alpha-2 and the locale it implies         |
| VAT           | EU VIES and the national VAT formats                 |
| Email         | RFC 5322 and RFC 5321                                |
| Bank accounts | ISO 13616, the IBAN registry and the mod-97 checksum |
| Cards         | ISO/IEC 7812 with the Luhn checksum                  |
| Postal codes  | The national postal authority format                 |

## Decisions

| Question   | Decision                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Area       | `data`; the rename is done (ADR 136)                                                                                            |
| Router     | `rule-data` lists the skill; no new area and no router                                                                          |
| Scope      | Rename plus a restructure into sections by domain                                                                               |
| Boundaries | Country formats and checksums here; boundary validation, schema constraints, locale formatting and forms stay with their owners |
| Additions  | IBAN/SEPA and payment card numbers with Luhn                                                                                    |
| Standards  | One cited standard per domain, as in the table above                                                                            |
| Delivery   | Plan only now                                                                                                                   |
| ADR        | The move is already recorded in ADR 136; a second ADR only if the restructure changes ownership                                 |

## Workstream A - Restructure by domain

One section per domain, each with the format, the example, the schema, and the
standard it comes from:

1. Email: the practical length and shape checks, the RFC the pattern follows,
   and disposable-domain detection as an optional layer.
2. Phone: E.164 first, per-country patterns after, with the library lookup.
3. Postal codes: one row per country with the postal authority as the source.
4. VAT: the national formats and the EU VIES path for real verification.
5. Tax and national identifiers, with the checksum where one exists.
6. Bank accounts: IBAN structure, country length, and the mod-97 check.
7. Payment cards: length per brand and the Luhn check, with a warning that a
   passing check does not prove a card exists.
8. Address and entity schemas per country.
9. Library integration, ending with the rule that the same schema serves the
   client and the server instead of two implementations.

## Workstream B - New domains

1. **IBAN and SEPA.** Country length table, the mod-97 checksum, and the note
   that a valid IBAN is not a valid account.
2. **Payment cards.** Brand prefixes and lengths, the Luhn check, and the
   boundary: the skill validates a format, it never touches card data in
   production beyond what PCI rules allow.

## Workstream C - Boundaries

- `rule-backend-security` owns validation at the request boundary and the trust
  model; this skill owns the format of the value.
- `rule-data-*` owns the database constraints; a Zod schema is not a substitute
  for a `CHECK` or a uniqueness constraint.
- `rule-styleguide-i18n` owns locale and `Intl` formatting; this skill owns
  whether the value is well formed.
- The frontend skills own the form; the schema they use is the one defined here.

## Proposed guardrails

Advisory first, and likely to stay advisory: a wrong regex is a correctness bug
that a pattern cannot reliably detect. The real verification is the test vectors.

| Rule id                        | Rejects                                                             | Tier | Source                  |
| ------------------------------ | ------------------------------------------------------------------- | ---- | ----------------------- |
| `validation-checksum-required` | an IBAN, VAT or card pattern with no checksum step where one exists | B    | ISO 13616, ISO/IEC 7812 |
| `validation-unsourced-pattern` | a country format with no cited standard                             | B    | This plan               |

## Assets and templates to ship

- `assets/templates/validation-vectors.json` - valid and invalid samples per
  format, usable as test data.
- `assets/templates/validation-schemas.ts` - the Zod schemas per domain.

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-data-sql` (ORDER)

Feeds: `rule-data` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Evaluation, move and decisions

- [x] Evaluate the area and record the outcome.
- [x] Move the skill to `rule-data-validation` (ADR 136).
- [x] Interview the owner and record the decisions.
- [x] Create this plan and the index entry.

### Phase 1 - Restructure

- [x] Rewrite the skill into the nine domain sections.
- [x] Add the standard cited by each section.
- [x] Add IBAN/SEPA and payment cards.
- [x] Add the library-sharing rule for client and server.

### Phase 2 - Guardrails and assets

- [x] Implement the two advisory rules with fixtures and a unit test each.
- [x] Ship the test-vector and schema templates.
- [x] Write the ADR for the checksum policy if the rules ever promote.

### Phase 3 - Verification

- [x] Run the test vectors against the schemas: every valid sample passes and
      every invalid sample fails.
- [x] Verify the IBAN mod-97 and the Luhn implementation with known vectors.
- [x] Mock VIES and confirm the client handles both answers.
- [x] Regenerate `docs/19-guardrails.md` with `pnpm census`.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                     | Class       | Model                     | Why                         |
| ---------------------------------------- | ----------- | ------------------------- | --------------------------- |
| Phase 0 - Evaluation, move and decisions | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale   |
| Phase 1 - Restructure                    | `T7-author` | `qwen3.8-max`             | skill bodies and references |
| Phase 2 - Guardrails and assets          | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code    |
| Phase 3 - Verification                   | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops     |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-data-validation/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/guardrails/__tests__/_accuracy.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 3 complete: `_vectors.test.mjs` runs every valid/invalid sample in
  `assets/templates/validation-vectors.json` against `validation-schemas.ts`
  (email, phone, postal, VAT, IBAN, card, Italian CF) and explicit IBAN mod-97
  known vectors (`GB82WEST12345698765432` valid / `...33` invalid,
  `DE89370400440532013000` valid / `...01` invalid) and Luhn known vectors
  (`4532015112830366` valid / `...67` invalid, `5555555555554444` valid /
  `...43` invalid); `_vies.test.mjs` mocks VIES fetch for both true and false
  answers plus unavailable/timeout and malformed XML (`parseViesResponse` /
  `checkVatVies` shipped in the schema template and referenced in the skill).
  `pnpm census && pnpm census:check` current (`docs/19-guardrails.md` up to
  date; no changes needed); node 15/15.
- Phase 2 complete: two Tier B advisory rules in
  `skills/rule-data-validation/guardrails/` (`validation-checksum-required`,
  `validation-unsourced-pattern`) with `_data-validation-source.js`, `index.js`
  and `guardrails:` frontmatter listing both; fixtures under
  `scripts/__tests__/fixtures/data-validation/` (clean/checksum-missing/
  unsourced-pattern) and two CORPUS pairs in `data-validation-corpus.mjs`;
  suites `_checksum-required.test.mjs`, `_unsourced-pattern.test.mjs`,
  `_templates.test.mjs`; templates shipped at
  `assets/templates/validation-vectors.json` (valid/invalid vectors for email,
  phone, postalCode, vat, iban, card, taxId) and
  `assets/templates/validation-schemas.ts` (Zod schemas + mod-97 + Luhn + CF
  check). No ADR is written: the checksum policy ADR is conditional on the
  rules ever promoting, and both stay Tier B advisory with no promotion step
  (no promotion exists for Tier B). Catalog scan 0 findings on the validation
  leaf; corpus both rules 1.00/1.00; CLAUDE 391 rules in 69 skills.
- Phase 1 complete: skill rewritten into nine domain sections (email, phone,
  postal, VAT, tax/national IDs, IBAN/SEPA, payment cards, address/entity
  schemas, library integration), each citing its standard (RFC 5322/5321,
  ITU-T E.164, national postal authorities, EU VIES/national VAT formats,
  DPR 396/1974 and national tax authorities, ISO 13616 + ISO 7064 mod-97,
  ISO/IEC 7812 + Luhn, ISO 3166-1 alpha-2, library APIs/Standard Schema).
  Added IBAN country lengths and mod-97 check, card brand prefixes/lengths and
  Luhn check with the "passing check is not payment authorization" warning,
  and the shared client/server schema rule. Skill measured 482 lines (was 562).
  Plan notes corrected: stale gates now use `packages/mcp/core` and
  `scripts/__tests__/fixtures`; Phase 3 target is `docs/19-guardrails.md` (not
  `docs/15-guardrails.md`); planned rule ids
  `validation-checksum-required`/`validation-unsourced-pattern` remain Phase 2
  and no `guardrails:` frontmatter was added yet.
- The move is complete; this plan is the skill's first implementation pass in
  its new area.
- The local articles are context only. None of them is a primary source for a
  country format, so the plan cites the standards and the postal and tax
  authorities instead.
- A passing Luhn check is a format check, not a payment authorization, and the
  skill says so before anyone ships it as a validation gate.
