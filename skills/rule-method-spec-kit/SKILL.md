---
name: rule-method-spec-kit
description: >-
  Use when following GitHub Spec Kit for spec-driven development: constitution, specify, plan, tasks, implement and converge.
tags:
  - "spec-kit"
  - "sdd"
  - "spec-driven"
  - "methodology"
  - "workflow"
  - "github"
frameworks: [all]
guardrails: [spec-kit-constitution-required]
inherits: [rule-method]
---

# rule-method-spec-kit - GitHub Spec Kit

Spec Kit carries one specification from a project constitution through
planning, task breakdown, implementation and a convergence check.

## Command spine

1. `/speckit-constitution` - create or amend the project constitution once per project.
2. `/speckit-specify` - describe the feature or application as a specification.
3. `/speckit-plan` - turn the specification into an implementation plan.
4. `/speckit-tasks` - break the plan into ordered tasks.
5. `/speckit-implement` - execute the tasks.
6. `/speckit-converge` - compare implementation with the specification and repeat until convergence reports converged.

Optional commands sit around that spine: clarify and analyze before planning;
bug-assess, bug-fix and bug-test for a defect; the assess-* intake chain for a
new idea.

## Artifacts and install

Run `specify init` in the repository. `.specify/` holds the templates, the
constitution and the feature specifications. Upstream guide:
https://github.com/github/spec-kit

## Boundaries

Spec Kit owns the workflow. [rule-process-adr](../rule-process-adr/SKILL.md) owns
decision records, [rule-process-code-review](../rule-process-code-review/SKILL.md)
owns review, and the styleguide skills own code standards.

## See also

- [rule-method](../rule-method/SKILL.md) - Chooser across the four frameworks
- [rule-mcp](../rule/SKILL.md) - Central skill index
