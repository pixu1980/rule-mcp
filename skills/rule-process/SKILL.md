---
name: rule-process
description: >-
  Use when following development workflows to route to the correct process
  skill. Covers ADRs, code review, documentation, feature workflow, session
  handoff and handon, and prose/prompt compression via rule_tool_compress.
  Methodology choice lives in rule-method.
tags:
  - "process"
  - "methodology"
  - "adr"
  - "workflow"
  - "code-review"
  - "documentation"
  - "handoff"
  - "handon"
  - "resume"
  - "session"
  - "compress"
  - "compression"
  - "tokens"
  - "terse"
  - "index"
frameworks: [all]
guardrails:
  - router-dead-link
  - router-tool-name
  - router-child-listed
  - router-quick-selection
  - router-no-stale-name
  - router-tag-single-owner
---

# rule-process - Process & Methodology Skills Index

## Available Skills

<!-- census:begin:route-table -->

| Skill                                                                | Tool                              | Frameworks            | Purpose                                             |
| -------------------------------------------------------------------- | --------------------------------- | --------------------- | --------------------------------------------------- |
| [rule-process-adr](../rule-process-adr/SKILL.md)                     | `rule_tool_process_adr`           | all                   | Architecture Decision Records                       |
| [rule-process-ai](../rule-process-ai/SKILL.md)                       | `rule_tool_process_ai`            | all                   | When code stops being the bottleneck                |
| [rule-process-cargo-release](../rule-process-cargo-release/SKILL.md) | `rule_tool_process_cargo_release` | cargo, github-actions | Release a Rust crate, securely                      |
| [rule-process-changelog](../rule-process-changelog/SKILL.md)         | `rule_tool_process_changelog`     | all                   | Derive it from the commits, at the tag              |
| [rule-process-code-review](../rule-process-code-review/SKILL.md)     | `rule_tool_process_code_review`   | all                   | Code Review Workflow                                |
| [rule-process-npm-release](../rule-process-npm-release/SKILL.md)     | `rule_tool_process_npm_release`   | npm, github-actions   | Release an npm package securely                     |
| [rule-process-readme](../rule-process-readme/SKILL.md)               | `rule_tool_process_readme`        | markdown, readme      | README structure for open source and internal repos |
| [rule-process-tdd](../rule-process-tdd/SKILL.md)                     | `rule_tool_process_tdd`           | all                   | Test-first development                              |
| [rule-process-uv-release](../rule-process-uv-release/SKILL.md)       | `rule_tool_process_uv_release`    | uv, github-actions    | Release a Python package with uv, securely          |

<!-- census:end:route-table -->

## Quick Selection Guide

<!-- census:begin:quick-selection -->

```text
Need to write a failing test first? -> rule-process-tdd
Need to record a decision? -> rule-process-adr
Need a changelog from the commits? -> rule-process-changelog
Need PR/MR review guidance? -> rule-process-code-review
Need README structure? -> rule-process-readme
Need to publish an npm package safely? -> rule-process-npm-release
Need to publish a Python package safely? -> rule-process-uv-release
Need to publish a Rust crate safely? -> rule-process-cargo-release
Need to keep a change minimal, or write English prose? -> rule-process-ai
```

<!-- census:end:quick-selection -->

## See also

- [rule-method](../rule-method/SKILL.md) - Development methodology chooser: BMAD, Spec Kit, OpenSpec, GSD
- [rule-mcp](../rule/SKILL.md) - Central skill index
