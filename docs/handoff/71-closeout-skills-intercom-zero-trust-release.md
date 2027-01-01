# 71 - closeout of skills, intercom, zero trust and release plan families

Branch: `main`
Date: 2027-01-01

## Summary

The skills catalog, intercom adapters and team, intercom zero trust and release
families are closed. One ADR records each family, and this handoff records the
closure. `docs/plans/plan-of-plans.md` stays the coordinator.

## Retired files

- 80 skill leaf plans under `docs/plans/skills/<area>/`.
- `docs/plans/skills/_skills-plan.md`.
- `docs/plans/_intercom-adapters.md`.
- `docs/plans/_intercom-team.md`.
- `docs/plans/_intercom-zerotrust.md`.

The retired rows in `docs/plans/plan-of-plans.md` point at the family ADRs.
`docs/plans/skills/README.md` and `docs/plans/skills/DEPENDENCIES.md` remain as
historical indexes and point at ADR 361.

## Decisions

- ADR 361 closes the skills catalog plan family.
- ADR 362 closes the intercom adapters and team plan family.
- ADR 363 closes the intercom zero trust plan.
- ADR 364 records the v0.7.0 and v0.7.1 release family and keeps handoffs
  68, 69 and 70 as release notes.

## Release record

- v0.7.0: tag `v0.7.0`, commit `1b84dc20`, release commit `9a143be2`, allowlist
  commit `83a6f6f6`, Release run `52975360444` success.
- v0.7.1: tag `v0.7.1`, release commit `3504e4ea`, Release run `52985173176`
  success, CI run `52985172847` success.

## Verification

Run the full local suite, lint, Prettier, census check and docs gates after the
closeout. The repository keeps `main` as the only branch and tag, and open
pull requests from forks are not part of this closeout.

## Resume Prompt

This file is `docs/handoff/71-closeout-skills-intercom-zero-trust-release.md`.
The plan catalog is closed. Read ADRs 361-364 for the family records. New work
starts with a new plan or ADR.
