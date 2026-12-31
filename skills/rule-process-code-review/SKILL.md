---
name: rule-process-code-review
description: >-
  Use when preparing, conducting, or improving a pull or merge request review. Covers review readiness, risk-based review, constructive feedback, approval gates, and follow-up ownership.
tags:
  - process
  - code-review
  - pull-request
  - quality
  - collaboration
frameworks: [all]
guardrails: [review-pr-template, review-finding-table, review-severity-ladder, review-evidence-resolves]
---

# Code Review Workflow

Code review protects the product and shares context; it is not a substitute for
automated checks or a venue for stylistic preference without consequence. Review
the smallest meaningful change and prioritize correctness, safety, and operability
over formatting that tooling can enforce.

## 1. Prepare a reviewable change

- Keep the change single-purpose and split unrelated refactors or formatting.
- State the problem, intended outcome, non-goals, risks, and notable trade-offs.
- Link the issue, ADR, design, or API contract when applicable.
- Provide reproducible verification steps and report commands actually run.
- Ensure CI, lint, tests, type checks, and build gates are green.
- Call out migrations, feature flags, rollout/rollback plans, user-visible changes, and follow-up work.

Prefer a sequence of small reviews over one large opaque diff. If a large change is unavoidable, provide a review order and isolate mechanical changes.

## 2. Review by risk, not line order

Start with change intent and system boundaries, then inspect paths with the highest cost of failure:

1. Authorization, privacy, secret handling, external input, destructive operations.
2. Domain invariants, data migrations, concurrency, retries, failure recovery.
3. Public contracts: API, schema, event, CLI, configuration, compatibility.
4. Performance-sensitive paths, observability, deployment, rollback.
5. Tests: meaningful behavior, boundary cases, regression test for a defect.
6. Readability, naming, duplication, maintainability.

Run or inspect relevant checks when practical. Do not approve a change solely because its diff appears reasonable.

## 3. Write actionable feedback

Every blocking comment states location, observed risk, and expected outcome or concrete fix. Mark severity clearly:

| The reviewer writes | The document stores | When                                                             |
| ------------------- | ------------------- | ---------------------------------------------------------------- |
| `blocking`          | `high`              | correctness, security, data loss, compatibility, required policy |
| `non-blocking`      | `medium`            | an improvement that does not prevent a safe merge                |
| `question`          | `low`               | context sought before a defect is assumed                        |

Rules read the stored column; a comment may write either name. A value outside the six is the failure.

Discuss the code, not the author. Avoid vague comments such as "this feels wrong";
explain the failure mode. Resolve threads only after the concern is addressed or
explicitly accepted with an owner and follow-up.

## 4. Approve and close the loop

Approve only when the change meets its stated acceptance criteria and required gates.
Ensure the merge strategy preserves repository history policy. After merge, verify
deployment or release signals when the change affects a running system. Record
major design choices as ADRs and schedule debt or follow-up items instead of
leaving ambiguous TODOs.

## 5. Reviewing code you did not write

Count what the change added, and not in lines: packages, abstractions and layers,
configuration and flags, network calls and services, build steps.

Then four questions, in order, before it merges:

1. **What did it add?** The list above, made explicit.
2. **Why did it add each one?** Any addition the author cannot explain is an addition nobody owns.
3. **Could the platform already do this?** The runtime has grown. A retry loop, a deadline, a unique ID, a date format, a deep clone: check before installing.
4. **What does this cost in six months?** Upgrades, advisories, debugging, onboarding, the reading time of every future maintainer.

The explainability test, the assistant question, the dependency argument, and the
accumulation-of-debt argument are in [rule-process-ai](../rule-process-ai/SKILL.md#reviewing-code-you-did-not-write).

## Rules and what no rule can see

| Rule                       | Checks                                                                                                     | Tier |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- | ---- |
| `review-pr-template`       | template names problem, outcome, non-goals, risks, and verification                                        | A    |
| `review-finding-table`     | `docs/reviews/*.md` findings table keeps Finding, Severity, Status, Evidence, Summary, each summary filled | B    |
| `review-severity-ladder`   | Severity is `high`, `medium`, `low`, `blocking`, `non-blocking`, or `question`                             | B    |
| `review-evidence-resolves` | Evidence path resolves from the repository root                                                            | B    |

The checklist is that table plus what no rule can see:

- Scope, intent, non-goals, risks, and verification match the diff and commands run.
- Automated CI, lint, test, type, and build gates are green and evidenced.
- Security, data, compatibility, performance, and operational risks were reviewed where relevant.
- Tests cover behavior and important failure paths, not implementation details alone.
- Feedback is specific, respectful, and severity-labeled; required changes and follow-ups have an owner.
- Release, flag, migration, and rollback implications are understood.

## Review machinery

| To do this              | Use                                                      | The server produces                                                       |
| ----------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| Run a persona review    | `rule_tool_impersonation` with a role and a target       | `docs/audits/<role>.md`, `docs/reviews/<role>.md`, `docs/plans/<role>.md` |
| Turn findings into work | the plan the trio derives, checked by the trio validator | a checklist whose steps name open findings                                |
| Check a review format   | the review-docs test suite                               | a failure naming the file and the rule                                    |

Methodology frameworks ([rule-method](../rule-method/SKILL.md)) organize delivery; human review here stays authoritative whatever framework runs.

## See also

- [rule-process](../rule-process/SKILL.md) - Process skill index
- [rule-process-ai](../rule-process-ai/SKILL.md) - AI lifecycle, generated-code review, dependency and debt arguments
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Tests and coverage gates
- [rule-backend-security](../rule-backend-security/SKILL.md) - Security review concerns
- [rule-process-adr](../rule-process-adr/SKILL.md) - Record durable architecture decisions
