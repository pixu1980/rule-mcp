# 363: Close out the intercom zero trust plan

- **Date**: 2027-01-01
- **Status**: accepted
- **Tags**: docs, closeout, plans, intercom, security
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

docs/plans/_intercom-zerotrust.md closed 18/18 with no open step. The plan delivered the trust store, verified envelopes, the send gate, roster trust checks, session-side checks, subagent inheritance and the audit allowlist. The trust model and defaults are recorded in ADR 358. The release shipped in v0.7.0.

## Outcome

- The plan file docs/plans/_intercom-zerotrust.md is retired.
- The zero trust implementation, tests, docs/security/codeql-triage.md and ADR 358 remain in the tree.
- The selector trust store uses .pi/intercom-trust.json with strict, balanced and permissive presets.

## Decision

Fold the zero trust plan into this ADR. Retire the plan row from plan-of-plans.md and delete the plan file. Keep ADR 358 as the decision record and the code and tests as the delivered artifact.

## Consequences

The plan file leaves the tree. This ADR and handoff 71 record the closure. Future trust changes extend ADR 358 or add a new decision record.

## What would end this

A trust boundary changes, a new preset or check is required, or an attack path is found that ADR 358 and the tests do not cover.

## Alternatives Considered

1. Keep the plan file as history (rejected: closed plans leave the tree).
2. Merge the record into ADR 358 (rejected: ADR 358 records the model, and this ADR records the plan closure).
