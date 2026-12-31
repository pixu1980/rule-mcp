---
name: rule-method-bmad
description: >-
  Use when following the BMAD Method, the Breakthrough Method for Agile AI-Driven Development. Covers the 4-phase workflow (analysis, planning, solution, implementation) with agent-guided execution.
tags:
  - "bmad"
  - "method"
  - "workflow"
  - "planning"
  - "architecture"
  - "implementation"
  - "ai-agents"
  - "agile"
  - "development-framework"
frameworks: [all]
guardrails: [bmad-expansion-current, bmad-install-stale, bmad-dual-scaffold]
---

# rule-method-bmad - BMAD Method Framework

The **BMAD Method** (Breakthrough Method for Agile AI-Driven Development) is an
AI-driven development framework that walks a project from ideation and planning
through agentic implementation. Specialized agents, guided workflows and
planning tracks adapt to the project's complexity.

## Install

- **Stable v6 (2026-10-21):** `npx bmad-method install`
- **Preview v7 (2026-10-21):** `npx skills add bmad-code-org/BMAD-METHOD`

Prerequisites, install detail and the project layout are in
[references/install.md](references/install.md); the dated reference snapshots
were verified on 2026-10-21 and upstream moves fast. One `_bmad/` root per
repository; check which module was installed when prompted.

## Core concepts

### Four phases

| Phase | Name           | Status    | What happens                                                |
| ----- | -------------- | --------- | ----------------------------------------------------------- |
| 1     | Analysis       | Optional  | Brainstorming, research, forge idea, product brief or PRFAQ |
| 2     | Planning       | Required  | Requirements: PRD, UX, SPEC                                 |
| 3     | Solutioning    | Required* | Architecture spine or detailed system architectures         |
| 4     | Implementation | Required  | Build epic by epic, story by story                          |

_Required for BMAD Method and Enterprise tracks; Quick Flow skips to implementation._

### Planning tracks

| Track           | Best for                                               | Artifacts                              |
| --------------- | ------------------------------------------------------ | -------------------------------------- |
| **Quick Flow**  | Bug fixes, simple features, clear scope (1-15 stories) | Tech-spec only                         |
| **BMAD Method** | Products, platforms, complex features (10-50+ stories) | PRD + architecture + UX                |
| **Enterprise**  | Compliance, multi-tenant systems (30+ stories)         | PRD + architecture + security + DevOps |

Story counts guide the choice; planning needs decide. Every workflow runs in a
**fresh chat** so agents start clean, and **BMAD-Help** (`bmad-help`) inspects
the project and recommends the next action. Workflows are invoked by name in
any AI IDE (Claude Code, Cursor, Codex CLI, and similar).

## Workflow spine

- **Analysis (optional):** `bmad-brainstorming`, `bmad-forge-idea`,
  `bmad-domain-research`, `bmad-market-research`, `bmad-technical-research`,
  `bmad-product-brief`, `bmad-prfaq`.
- **Planning:** `bmad-prd` (create, update or validate the PRD) and
  `bmad-ux` when UX matters; Quick Flow uses `bmad-quick-dev` directly.
- **Solutioning:** `bmad-create-architecture`, then
  `bmad-create-epics-and-stories`, then the optional
  `bmad-check-implementation-readiness` gate.
- **Implementation:** `bmad-sprint-planning`, then per story
  `bmad-create-story`, `bmad-dev-story`, `bmad-code-review`; finish with
  `bmad-retrospective`. `bmad-correct-course` handles mid-sprint change and
  `bmad-sprint-status` tracks progress.
- **Quick Flow:** `bmad-quick-dev` for a unified small change and
  `bmad-dev-auto` for one unattended dev-loop iteration.

The full per-phase tables and the all-workflows quick reference are in
[references/workflow-matrix.md](references/workflow-matrix.md).

## Agents

| Agent           | Skill                    | Role                                     | When to use                     |
| --------------- | ------------------------ | ---------------------------------------- | ------------------------------- |
| **Analyst**     | `bmad-agent-analyst`     | Research, brainstorming, domain analysis | Phase 1 analysis workflows      |
| **PM**          | `bmad-agent-pm`          | Product discovery, PRD, requirements     | Phase 2 planning, epics/stories |
| **UX Designer** | `bmad-agent-ux-designer` | User experience, visual design           | After PRD, before architecture  |
| **Architect**   | `bmad-agent-architect`   | Technical decisions, architecture        | Phase 3 solutioning, readiness  |
| **Developer**   | `bmad-agent-dev`         | Implementation, coding, review           | Phase 4 implementation          |

Invoke the agent in the IDE (for example `bmad-agent-architect`), then run its
workflow (for example `bmad-create-architecture`).

## Context and customization

Each phase document is context for the next: analysis docs -> PRD ->
architecture -> epics and stories -> code. Keep `_bmad-output/project-context.md`
with stack, implementation rules and coding standards; `bmad-generate-project-context`
can generate it.

Every skill ships `customize.toml`; overrides merge in priority order:
`_bmad/custom/{skill}.user.toml` (gitignored, wins), `_bmad/custom/{skill}.toml`
(committed team overrides), then the skill default. Scalars: override wins;
tables: deep merge; arrays of tables with `code` or `id`: merge by key; other
arrays: append. `bmad-customize` writes the override and verifies the merge.

## Boundaries

[rule-method](../rule-method/SKILL.md) owns the chooser between methodology
frameworks; [rule-process-adr](../rule-process-adr/SKILL.md) owns decision
records and [rule-process-code-review](../rule-process-code-review/SKILL.md)
owns human review whatever framework runs.

## See also

- [references/install.md](references/install.md) - dated install block and project layout
- [references/workflow-matrix.md](references/workflow-matrix.md) - dated per-phase workflow tables and quick reference
- [rule-method](../rule-method/SKILL.md) - development methodology chooser
- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
