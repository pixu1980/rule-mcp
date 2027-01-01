# 361: Close out the skills catalog plan family

- **Date**: 2027-01-01
- **Status**: accepted
- **Tags**: docs, closeout, plans, skills
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The skills catalog plan family held 80 skill leaf plans under `docs/plans/skills/<area>/` and the level-1 orchestrator docs/plans/skills/_skills-plan.md. All 80 leaf plans reached Status done with no open checkbox. The orchestrator closed 80/80 and exhausted stages 0-10. The family shipped in v0.7.0 and v0.7.1. The owner chose one closeout ADR for the catalog family.

## Outcome

- 80 skill leaf plans and docs/plans/skills/_skills-plan.md are retired from the tree.
- The delivered catalog keeps 89 skills, 117 tools, 207 resources, 14 prompts, 22 commands, 506 guardrail rules in 88 skill directories and 104 baseline rules.
- Area routers and guardrail families remain recorded in ADRs 347-358 and earlier records.

## Decision

Fold the catalog plan family into this ADR. Retire the family rows from plan-of-plans.md and delete the plan files. The catalog, skills and tests remain as the delivered artifact.

## Consequences

The plan files leave the tree. This ADR and handoff 71 record the closure. New skill work starts from a new plan or ADR, not from a retired leaf.

## What would end this

A skill plan returns with open work, or a catalog change needs context that this ADR and the skills tree cannot supply.

## Alternatives Considered

1. Keep the 80 plan files as history (rejected: the lifecycle deletes closed plan files).
2. Write one closeout ADR per leaf (rejected: the owner chose one ADR per family).
