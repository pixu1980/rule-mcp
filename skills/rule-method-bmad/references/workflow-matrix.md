# BMAD workflow matrix (verified 2026-10-21)

## Phase 1: Analysis (optional)

| Workflow                  | Purpose                                                        | Produces                                                |
| ------------------------- | -------------------------------------------------------------- | ------------------------------------------------------- |
| `bmad-brainstorming`      | Brainstorm project ideas with guided facilitation              | `brainstorm.html` + optional `brainstorm-intent.md`     |
| `bmad-forge-idea`         | Pressure-test an idea until it hardens or dies cheaply         | `forge-report.html` + `forged-idea.md` when hardened    |
| `bmad-domain-research`    | Validate domain assumptions                                    | Research findings                                       |
| `bmad-market-research`    | Validate market assumptions                                    | Research findings                                       |
| `bmad-technical-research` | Validate technical assumptions                                 | Research findings                                       |
| `bmad-product-brief`      | Capture strategic vision (concept is clear)                    | `brief.md` + `addendum.md` + optional HTML/presentation |
| `bmad-prfaq`              | Working Backwards - stress-test product concept customer-first | `prfaq-{project}.md`                                    |

## Phase 2: Planning (required for BMAD Method and Enterprise)

| Workflow   | Purpose                                  | Produces                                                                                           |
| ---------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `bmad-prd` | Create, update, or validate a PRD        | Create/Update: `prd.md` + `addendum.md` + `.memlog.md`. Validate: `validation-report.html` + `.md` |
| `bmad-ux`  | Design user experience (when UX matters) | `DESIGN.md` (visual) + `EXPERIENCE.md` (behavioral) spine pair + `.memlog.md`                      |

The PRD workflow has three intents: **Create** (coached discovery), **Update**
(existing PRD plus change signal), **Validate** (critique against a checklist
and produce an HTML findings report). Invoke the UX-Designer agent and run
`bmad-ux` after the PRD when the project has a user interface. For simple
features and bug fixes, Quick Flow's `bmad-quick-dev` handles planning and
implementation in one workflow.

## Phase 3: Solutioning (required for BMAD Method and Enterprise)

| Workflow                              | Purpose                                    | Produces                                             |
| ------------------------------------- | ------------------------------------------ | ---------------------------------------------------- |
| `bmad-create-architecture`            | Make technical decisions explicit          | `ARCHITECTURE-SPINE.md` (default) or hydrated output |
| `bmad-create-epics-and-stories`       | Break requirements into implementable work | Epic files with stories                              |
| `bmad-check-implementation-readiness` | Gate check before implementation           | PASS / CONCERNS / FAIL decision                      |

Order: architecture first (`bmad-agent-architect`, `bmad-create-architecture`),
then epics and stories (`bmad-agent-pm`, `bmad-create-epics-and-stories`), then
the optional readiness check (`bmad-agent-architect`,
`bmad-check-implementation-readiness`). Architecture decisions (database, API
patterns, tech stack) directly affect how work is broken into stories.

## Phase 4: Implementation

Invoke `bmad-agent-dev` and run `bmad-sprint-planning` to create
`sprint-status.yaml`. For each story repeat in a fresh chat:

| Step | Agent | Workflow            | Purpose                          |
| ---- | ----- | ------------------- | -------------------------------- |
| 1    | DEV   | `bmad-create-story` | Create story file from epic      |
| 2    | DEV   | `bmad-dev-story`    | Implement the story              |
| 3    | DEV   | `bmad-code-review`  | Quality validation (recommended) |

After completing all stories in an epic, invoke `bmad-agent-dev` and run
`bmad-retrospective`. Additional workflows: `bmad-correct-course` (mid-sprint
change), `bmad-sprint-status` (progress tracking), `bmad-retrospective`
(lessons learned).

## Quick Flow (parallel track)

| Workflow         | Purpose                                                         | Produces           |
| ---------------- | --------------------------------------------------------------- | ------------------ |
| `bmad-quick-dev` | Unified flow - clarify intent, plan, implement, review, present | `spec-*.md` + code |
| `bmad-dev-auto`  | One unattended dev-loop iteration - small intent in, code out   | `spec-*.md` + code |

## Quick reference: all workflows

| Workflow                 | Command                               | Agent       | Phase | Purpose                          |
| ------------------------ | ------------------------------------- | ----------- | ----- | -------------------------------- |
| **BMAD-Help**            | `bmad-help`                           | Any         | -     | Intelligent guide - ask anything |
| Brainstorming            | `bmad-brainstorming`                  | Analyst     | 1     | Guided ideation                  |
| Forge Idea               | `bmad-forge-idea`                     | Analyst     | 1     | Pressure-test an idea            |
| Domain Research          | `bmad-domain-research`                | Analyst     | 1     | Domain assumptions               |
| Market Research          | `bmad-market-research`                | Analyst     | 1     | Market assumptions               |
| Technical Research       | `bmad-technical-research`             | Analyst     | 1     | Technical assumptions            |
| Product Brief            | `bmad-product-brief`                  | Analyst     | 1     | Strategic vision                 |
| PRFAQ                    | `bmad-prfaq`                          | Analyst     | 1     | Working Backwards                |
| PRD                      | `bmad-prd`                            | Any         | 2     | Create/update/validate PRD       |
| UX Design                | `bmad-ux`                             | UX Designer | 2     | User experience design           |
| Architecture             | `bmad-create-architecture`            | Architect   | 3     | Technical decisions              |
| Epics & Stories          | `bmad-create-epics-and-stories`       | PM          | 3     | Break down requirements          |
| Readiness Check          | `bmad-check-implementation-readiness` | Architect   | 3     | Gate check                       |
| Sprint Planning          | `bmad-sprint-planning`                | DEV         | 4     | Initialize tracking              |
| Create Story             | `bmad-create-story`                   | DEV         | 4     | Prepare next story               |
| Dev Story                | `bmad-dev-story`                      | DEV         | 4     | Implement a story                |
| Code Review              | `bmad-code-review`                    | DEV         | 4     | Quality validation               |
| Correct Course           | `bmad-correct-course`                 | DEV         | 4     | Mid-sprint changes               |
| Sprint Status            | `bmad-sprint-status`                  | DEV         | 4     | Track progress                   |
| Retrospective            | `bmad-retrospective`                  | DEV         | 4     | Lessons learned                  |
| Quick Dev                | `bmad-quick-dev`                      | DEV         | 2-4   | Unified quick flow               |
| Dev Auto                 | `bmad-dev-auto`                       | DEV         | 2-4   | Unattended dev loop              |
| Generate Project Context | `bmad-generate-project-context`       | Analyst     | -     | Auto-generate context            |
| Customize                | `bmad-customize`                      | -           | -     | Guided customization             |
