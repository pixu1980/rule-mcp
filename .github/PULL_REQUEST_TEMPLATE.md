<!-- What CI actually enforces - keep this list in sync with .github/workflows/ci.yml -->

## Problem

<!-- what is wrong or missing, with the issue or incident link -->

## Outcome

<!-- what changes for the reader or user, and the notable trade-offs -->

## Non-goals

<!-- what this change deliberately leaves out -->

## Risks

<!-- migrations, feature flags, rollout/rollback, compatibility or user-visible impact -->

## Verification

- [ ] `pnpm test:all` is green (or the affected scope, stated below)
- [ ] `pnpm lint` and `pnpm format` are clean
- [ ] `pnpm census:check` is current (run `pnpm census` after catalog changes)
- [ ] Conventional Commits with a mandatory scope (`type(scope): subject`)
- [ ] Structural change carries an ADR in `docs/adr/` (skip for small fixes)
- [ ] Commands actually run and their results are reported
