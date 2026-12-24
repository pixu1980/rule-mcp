---
name: rule-method-gsd
description: >-
  Use when running unattended or iterative coding loops with GSD, Ralph loops or Task Master.
tags:
  - "gsd"
  - "ralph"
  - "task-master"
  - "methodology"
  - "loop"
  - "context-engineering"
  - "automation"
frameworks: [all]
guardrails: [gsd-verification-required]
inherits: [rule-method]
---

# rule-method-gsd - GSD, Ralph loops and Task Master

Attended phase loops and unattended task loops: the agent works through a
bounded task list in fresh context and verifies each step.

## Command spine

- **GSD Core**: install with `npx @opengsd/gsd-core@latest`; `/gsd-new-project`
  starts greenfield work, `/gsd-onboard` an existing repository. The loop is
  discuss, plan, execute, verify, ship, with heavy work in fresh-context
  subagents.
- **Ralph loop**: repeat one small task through an unattended loop, checking the
  test or status condition after each iteration and stopping on success or at a
  bounded iteration count.
- **Task Master**: `task-master init`, `task-master parse-prd`, `task-master
next`, `task-master show`, `task-master research`, `task-master rules` and
  `task-master move` manage the task list an agent works through.

## Upstream

- GSD Core: https://github.com/open-gsd/gsd-core
- Ralph loop: https://ghuntley.com/ralph/
- Task Master: https://github.com/eyaltoledano/claude-task-master

## Boundaries

A loop owns task iteration. [rule-process-adr](../rule-process-adr/SKILL.md) owns
decision records, [rule-process-code-review](../rule-process-code-review/SKILL.md)
owns review, and the styleguide skills own code standards. Stop the loop when
the task is green or the bound is reached, not when the context runs out.

## See also

- [rule-method](../rule-method/SKILL.md) - Chooser across the four frameworks
- [rule-mcp](../rule/SKILL.md) - Central skill index
