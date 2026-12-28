---
name: rule-process
description: >-
  Use when following development methodologies to route to the correct process
  skill. Covers ADRs, BMAD, code review, documentation, feature workflow,
  session handoff and handon, and prose/prompt compression via rule_tool_compress.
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

| Skill                                                                | Purpose                                                                         | When to Use                                                                       |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [rule-process-ai](../rule-process-ai/SKILL.md)                       | Intent to incident, plan before code, gates, review, scope and prose discipline | Planning how AI fits the lifecycle, or writing anything a reader will see         |
| [rule-process-adr](../rule-process-adr/SKILL.md)                     | Architecture Decision Records                                                   | After every scaffold/detect/detect call                                           |
| [rule-process-code-review](../rule-process-code-review/SKILL.md)     | Code Review Workflow                                                            | Preparing and conducting risk-based PR/MR review                                  |
| [rule-process-tdd](../rule-process-tdd/SKILL.md)                     | Test-first development                                                          | Red-green-refactor, what to cover, accessibility assertions                       |
| [rule-process-changelog](../rule-process-changelog/SKILL.md)         | Changelog generated from the commits                                            | Adding a changelog, or fixing one that drifted from the history                   |
| `rule_tool_compress` / `/rule-compress`                              | Say it in fewer tokens                                                          | Writing answers, commits, reviews, docs without filler                            |
| `rule_tool_handoff` / `/rule-handoff`                                | LLM Session Handoff                                                             | Closing a session, resuming in new chat                                           |
| [rule-process-npm-release](../rule-process-npm-release/SKILL.md)     | Secure npm Release                                                              | Publishing a package: Trusted Publishing, staged releases, supply-chain hardening |
| [rule-process-uv-release](../rule-process-uv-release/SKILL.md)       | Secure Python release with uv                                                   | Publishing to PyPI: Trusted Publishing, `uv build --no-sources`, no token         |
| [rule-process-cargo-release](../rule-process-cargo-release/SKILL.md) | Secure Rust release with cargo                                                  | Publishing to crates.io: Trusted Publishing, 30-minute token, dry run first       |
| [rule-process-readme](../rule-process-readme/SKILL.md)               | README structure for open source and internal repos                             | Writing or rewriting a project README                                             |

## Quick Selection Guide

```
Need to write a failing test first?    -> rule-process-tdd
Need to record a decision?              -> rule-process-adr
Need spec-driven / Spec Kit / OpenSpec / loop methodology? -> rule-method
Need a changelog from the commits?      -> rule-process-changelog
Need PR/MR review guidance?             -> rule-process-code-review
Need shorter answers without losing facts? -> rule_tool_compress
Need to close/resume a session?         -> rule_tool_handoff
Need to publish an npm package safely?  -> rule-process-npm-release
Need to publish a Python package safely? -> rule-process-uv-release
Need to publish a Rust crate safely?     -> rule-process-cargo-release
Need to keep a change minimal, or write English prose? -> rule-process-ai
```

## See also

- [rule-method](../rule-method/SKILL.md) - Development methodology chooser: BMAD, Spec Kit, OpenSpec, GSD
- [rule-mcp](../rule/SKILL.md) - Central skill index
