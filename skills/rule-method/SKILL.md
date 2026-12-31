---
name: rule-method
description: >-
  Use when choosing or following a spec-driven development methodology: BMAD, GitHub Spec Kit, OpenSpec or GSD loops. Covers the chooser and the cross-framework rules.
tags:
  - "method"
  - "methodology"
  - "sdd"
  - "spec-driven"
  - "bmad"
  - "spec-kit"
  - "openspec"
  - "gsd"
  - "router"
  - "index"
frameworks: [all]
guardrails: [method-single-framework, method-output-not-in-src]
---

# rule-method - Development Methodology Skills Index

Pick one methodology framework per repository: the frameworks are alternatives,
not layers. This router owns the chooser and the cross-framework rules; each
leaf owns its framework's command spine and artifacts.

## Available skills

| Skill                                                    | Framework                        | Use when                                                                 |
| -------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------ |
| [rule-method-bmad](../rule-method-bmad/SKILL.md)         | BMAD Method                      | Full-project lifecycle with phases, agents and planning tracks           |
| [rule-method-spec-kit](../rule-method-spec-kit/SKILL.md) | GitHub Spec Kit                  | A constitution carried through specify, plan, tasks, implement, converge |
| [rule-method-openspec](../rule-method-openspec/SKILL.md) | OpenSpec                         | Brownfield changes with delta specs and minimal ceremony                 |
| [rule-method-gsd](../rule-method-gsd/SKILL.md)           | GSD, Ralph loops and Task Master | Unattended and iterative task loops                                      |

## Choosing one framework

```
Greenfield, full lifecycle with named agents and phases  -> rule-method-bmad
Constitution then specify, plan, tasks, implement, converge -> rule-method-spec-kit
Brownfield delta specs with minimal ceremony             -> rule-method-openspec
Unattended or iterative loops                            -> rule-method-gsd
```

Install one framework per repository. When two marker sets exist (`_bmad/` and
`.specify/`, for example), a root `FRAMEWORK.md` names the active framework.

## Cross-framework rules

The router owns `method-single-framework` (two framework marker sets with no
`FRAMEWORK.md`) and `method-output-not-in-src` (methodology artifacts committed
under `src/` or `skills/`). Both read the injected repo-relative `fileList` and
stay advisory; framework-specific rules live with the leaf that owns them.

## See also

- [rule-process](../rule-process/SKILL.md) - Process skills: ADRs, review, changelog, handoff
- [references/landscape.md](references/landscape.md) - Framework comparison, 90-day rule and Kiro data-posture note
- [rule-mcp](../rule/SKILL.md) - Central skill index
