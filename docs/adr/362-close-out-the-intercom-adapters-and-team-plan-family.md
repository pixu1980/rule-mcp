# 362: Close out the intercom adapters and team plan family

- **Date**: 2027-01-01
- **Status**: accepted
- **Tags**: docs, closeout, plans, intercom
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The intercom family held docs/plans/_intercom-adapters.md and docs/plans/_intercom-team.md. Both plans reached Status done with every step closed. Their release step WS14-T1 shipped in v0.7.0. The owner chose one closeout ADR for both plans.

## Outcome

- Adapter plans, peer adapters, channel citations, host delivery and turn evidence are delivered.
- Team roster, ledger items, perimeter checks, verdicts and subagent inheritance are delivered.
- Both plan files are retired. The Release run 52975360444 and later fixes remain recorded in the release family ADR 364.

## Decision

Fold the intercom adapters and team plans into this ADR. Retire both plans from plan-of-plans.md and delete the plan files. Keep the code and tests as the delivered artifact.

## Consequences

Both plan files leave the tree. This ADR and handoff 71 record the closure. Intercom behavior is documented in the command bodies, docs/analysis/intercom.md and the zero trust ADR 358.

## What would end this

An intercom adapter or team task reopens, or a new host contract needs context that this ADR does not provide.

## Alternatives Considered

1. Keep both plan files as history (rejected: closed plans leave the tree).
2. Write one closeout ADR per intercom plan (rejected: the owner chose one ADR per family).
