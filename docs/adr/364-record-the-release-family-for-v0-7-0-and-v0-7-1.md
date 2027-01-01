# 364: Record the release family for v0.7.0 and v0.7.1

- **Date**: 2027-01-01
- **Status**: accepted
- **Tags**: docs, closeout, release, plans
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Handoffs 68, 69 and 70 recorded v0.7.0 deferred at the owner gate. The owner then chose one v0.7.0 release carrying the skills catalog, intercom adapters, intercom team and zero trust. A second patch v0.7.1 closed the post-tag coverage and changelog checks. The release family has no plan file, so this ADR records the family and keeps handoffs 68, 69 and 70 as the release notes.

## Outcome

- v0.7.0 shipped at tag v0.7.0. The release commit is 9a143be2 and the audit allowlist commit is 83a6f6f6. The annotated tag was moved to commit 1b84dc20. Release run 52975360444 succeeded and the GitHub Release is published.
- v0.7.1 shipped at tag v0.7.1, release commit 3504e4ea. Release run 52985173176 succeeded and CI run 52985172847 succeeded.
- Handoffs 68, 69 and 70 remain in docs/handoff/ as the release notes; the closeout handoff 71 records the overall family closure.

## Decision

Record the v0.7.0 and v0.7.1 release family in this ADR. Keep handoffs 68, 69 and 70 and the HANDOFF.md index as historical records. Delete no plan file for this family because no release plan file exists.

## Consequences

The release family now has one ADR and one closeout handoff. Release history, asset names and run ids stay traceable from this record and the two tags.

## What would end this

A new release family opens, or a later release changes the scope or assets of v0.7.0 or v0.7.1 in a way these records cannot explain.

## Alternatives Considered

1. Delete handoffs 68, 69 and 70 (rejected: handoffs are permanent session records).
2. Record the release family only in plan-of-plans.md (rejected: the lifecycle records closed families in ADRs).
