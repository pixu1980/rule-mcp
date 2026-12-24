# Methodology landscape (verified 2026-10-21)

The four frameworks this area covers are alternatives, not layers. Each one
carries a different artifact shape and a different amount of ceremony.

| Framework                              | Shape                                                                                                                            | Artifacts                                                                                                  | Ceremony and fit                                                                      | Upstream                                                                                                              |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **BMAD Method**                        | Four phases (analysis optional, planning, solutioning, implementation) with agents and planning tracks                           | `_bmad/` config plus `_bmad-output/` planning and implementation artifacts                                 | Heaviest; full-project delivery with analyst, PM, architect and dev agents            | https://github.com/bmad-code-org/BMAD-METHOD                                                                          |
| **GitHub Spec Kit**                    | Constitution, specify, plan, tasks, implement, converge; repeat implement and converge until convergence reports `Converged`     | `.specify/` templates, `constitution.md`, feature specs and plans                                          | Thorough but heavyweight: rigid phase gates, a lot of Markdown, Python setup          | https://github.com/github/spec-kit                                                                                    |
| **OpenSpec**                           | Propose a change with delta specs, apply it, archive the completed change                                                        | `openspec/specs/` current specs, `openspec/changes/` in-flight changes, dated archive                      | Minimal ceremony; built for brownfield changes with plain Markdown                    | https://github.com/Fission-AI/OpenSpec                                                                                |
| **GSD Core, Ralph loops, Task Master** | Phase loop of discuss, plan, execute, verify, ship; or a bounded unattended task loop; Task Master keeps a PRD-derived task list | GSD `planning/` artifacts (`ROADMAP.md`, `STATE.md`, phase plans and verification); Task Master task files | Unattended and iterative loops with fresh-context subagents; lighter per-task process | https://github.com/open-gsd/gsd-core, https://ghuntley.com/ralph/, https://github.com/eyaltoledano/claude-task-master |

## Pick one framework for 90 days

Choose one framework for a repository and run it for at least 90 days (one
quarter) before evaluating a switch. In that window, collect delivery evidence:
rework after specification, cycle time from intent to merge, first-pass merge
rate, and how often the artifacts were actually read. Switching sooner resets
the baseline and usually leaves two half-migrated artifact sets behind. At the
end of the 90 days, decide from the evidence whether to keep the framework or
migrate; do not run two frameworks in one repository meanwhile. If two marker
sets exist during a migration, a root `FRAMEWORK.md` names the active one.

## Kiro data posture

Kiro (AWS) is a spec-driven IDE outside these four packages. OpenSpec's
comparison calls it powerful but says it locks teams into its IDE and limits
them to Claude models, and its specs, hooks and agent context live in the
vendor's workspace rather than in the repository. Check that hosted data
posture against your policy before adopting it for code or specifications that
cannot leave your own tooling. Upstream: https://kiro.dev

## Sources

- OpenSpec README comparison, https://github.com/Fission-AI/OpenSpec
- GitHub Spec Kit README, https://github.com/github/spec-kit
- GSD Core README, https://github.com/open-gsd/gsd-core
- BMAD Method, https://github.com/bmad-code-org/BMAD-METHOD
- Ralph loop, https://ghuntley.com/ralph/
- Task Master, https://github.com/eyaltoledano/claude-task-master
