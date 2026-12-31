---
name: rule-method-openspec
description: >-
  Use when following OpenSpec for brownfield changes with delta specs and minimal ceremony.
tags:
  - "openspec"
  - "sdd"
  - "spec-driven"
  - "brownfield"
  - "delta-spec"
  - "methodology"
frameworks: [all]
guardrails: [openspec-change-proposal]
inherits: [rule-method]
---

# rule-method-openspec - OpenSpec

OpenSpec adds a lightweight spec layer to an existing repository: propose a
change, write its delta specs, apply it, then archive it.

## Command spine

- `openspec init` installs the spec layer; `openspec update` refreshes it.
- `/openspec-propose <change>` drafts a change proposal with delta specs against
  the current specs.
- `/openspec-apply-change` implements the approved change.
- `/openspec-archive-change` archives the completed change under
  `openspec/changes/archive/`.

The expanded profile adds `openspec-new-change`, `openspec-continue-change`,
`openspec-ff-change`, `openspec-verify-change`, `openspec-bulk-archive-change`
and `openspec-onboard`; select it with `openspec config profile` and apply with
`openspec update`.

## Artifacts

`openspec/specs/` holds the current specs; `openspec/changes/` holds in-flight
changes; archived changes are dated. It is built for brownfield work and keeps
ceremony lower than rigid phase gates. Upstream:
https://github.com/Fission-AI/OpenSpec and https://openspec.dev

## Boundaries

OpenSpec owns the change workflow. [rule-process-adr](../rule-process-adr/SKILL.md)
owns decision records, [rule-process-code-review](../rule-process-code-review/SKILL.md)
owns review, and the styleguide skills own code standards.

## See also

- [rule-method](../rule-method/SKILL.md) - Chooser across the four frameworks
- [rule-mcp](../rule/SKILL.md) - Central skill index
