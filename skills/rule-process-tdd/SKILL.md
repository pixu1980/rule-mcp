---
name: rule-process-tdd
description: >-
  Use when developing test-first (red-green-refactor) or when writing tests: unit tests via TDD,
  accessibility assertions, or choosing what to cover. Covers failing-test-first discipline,
  assertion quality, the twelve Test Desiderata properties, and closing the loop with rule_tool_check.
tags:
  - process
  - tdd
  - testing
  - a11y
  - quality
frameworks: [all]
guardrails:
  - tdd-no-focused-test
  - tdd-no-assertionless-test
  - tdd-no-tautological-assert
  - tdd-no-mocked-subject
---

# rule-process-tdd - Test-first development

Tests protect behavior; TDD is the discipline that makes the test the first consumer of an
interface and a design tool, not just a net. A suite is a net, not a proof: it catches the
regressions it covers and says nothing about the rest. This skill owns the discipline and the test
design; the runner, mocking, coverage gates and a11y tooling live with their owners, linked below.

## 1. Red, write a failing test first

- Write the test that asserts the behavior you want BEFORE the implementation exists.
- Name the test after the behavior, not the method: `does not charge shipping over 50 euros`.
- Assert the observable contract, not the internal steps. One behavior per test.
- Run the test and confirm it FAILS for the reason you expect (the feature is missing), never
  because the assertion itself is broken.
- If no test can fail yet, the behavior is not testable at this boundary: restructure.

## 2. Green, make it pass in the shortest honest way

- Implement only what the failing test requires. No speculative generality.
- Re-run the whole focused suite: the new test and every test that could regress.
- A test that passes for the wrong reason (no assertion, always-true condition, mocked too widely)
  is a false green: it is worse than no test, because it is read as coverage.

## 3. Refactor, keep it green while cleaning it

- Refactor under the running suite; every intermediate state stays green.
- Remove duplication, rename for intent, extract helpers with a single responsibility.
- Your refactor is safe only as far as the suite reaches: if a corner is uncovered, write the
  test that would have caught the change before refactoring it.

## 4. Choose what to cover

- Follow the test pyramid: many fast unit tests, fewer integration tests, the fewest end-to-end.
- Cover the behavior that matters (the assertion that would have caught the last bug), not line
  counts. 100% line coverage of meaningless branches is decoration.
- Test the boundary conditions: empty input, max size, overflow, duplicates, races, failure paths.
- When a test is flaky, hunt the race behind it, a flaky test undermines every result it reports.

## 5. Accessibility tests

An accessibility assertion is still an assertion: write it before the fix. The
criteria, the tool matrix and the Playwright plus `@axe-core/playwright` shape
(carrying the `a11y-test-required` rule) live in
[rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md). The manual keyboard
path stays the part automation cannot write; walk each interaction after the
suite is green.

Templates use the catalog names `a11y-test-basic`, `a11y-test-forms`,
`a11y-test-components` and `playwright-config`, read through the
`rule://templates` and `rule://a11y` resources.

## 6. Close the loop

- Run the tests and report the real outcome: the command you executed and its
  result. Never claim unexecuted checks passed.
- Validate the test code itself with `rule_tool_check` and iterate until the
  guardrails pass.
- Finish by proposing a conventional commit with a mandatory scope, e.g.
  `test(<scope>): add ...`.

## Runner rule

- **Vitest is the default** for Vite and frontend projects, and the only runner
  a new project should adopt.
- **`node:test` is admitted** when the project already runs on the Node test
  runner: libraries, CLIs and Node services. The same naming, the same
  package-level `tests/` directory and the same thresholds apply, run with
  `node --test`.
- **Jest stays the Expo and React Native exception**, because the native module
  layer does not run under Vitest; see the
  [`mobile-test-runner`](../rule-platform-mobile/SKILL.md) rule.

This repository runs its suites with `node --import ./scripts/alias-hook.mjs --test`,
a citable case of the admitted runner. Runner configuration, mocking and
coverage gates are owned by [rule-devops-testing](../rule-devops-testing/SKILL.md).

## Boundaries

| Question                                           | Owner                                     |
| -------------------------------------------------- | ----------------------------------------- |
| Which runner, config, mocking                      | `rule-devops-testing`                     |
| Coverage thresholds and the CI gate                | `rule-devops-testing`                     |
| What to cover and how to name the test             | this skill                                |
| a11y criteria, tools and the Playwright spec shape | `rule-styleguide-a11y`                    |
| E2E journeys that protect the product              | `rule-devops-testing`, `rule-method-bmad` |

A threshold is a floor, not evidence: the numbers and the CI gate are owned by
[rule-devops-testing](../rule-devops-testing/SKILL.md).

## Test Desiderata

The pyramid gives the suite its shape; the twelve Test Desiderata properties
say what makes an individual test worth keeping. They have no rank in the
source; each buys something and costs something.

| Property              | What it buys                                     | What it costs, or meets                 |
| --------------------- | ------------------------------------------------ | --------------------------------------- |
| Isolated              | the same result whatever the order               | setup discipline                        |
| Composable            | one dimension of variability at a time           | more, smaller tests                     |
| Deterministic         | a result that changes only when the code changes | control of time, randomness and network |
| Fast                  | a suite you actually run                         | prediction                              |
| Writable              | a test cheaper than the code it covers           | depth                                   |
| Readable              | a reader sees why the test exists                | brevity                                 |
| Behavioral            | the result follows the behavior                  | structure coupling                      |
| Structure-insensitive | refactoring does not break it                    | the temptation to assert on internals   |
| Automated             | it runs without a human                          | an initial harness                      |
| Specific              | a failure names its cause                        | strictness                              |
| Predictive            | passing means shippable                          | speed                                   |
| Inspiring             | passing builds confidence                        | the others, jointly                     |

Automating makes tests faster while prediction makes them slower;
composability is the one property that buys both, which is why the pyramid
keeps many small tests and few honest end-to-end ones.

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Runner, mocking and coverage gates
- [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) - Accessibility criteria and tools
- [rule-process-code-review](../rule-process-code-review/SKILL.md) - Risk-based PR/MR review and a11y bridge
- [rule-process-ai](../rule-process-ai/SKILL.md) - YAGNI guardrails that pair with test-first work
- [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md) - Code style that tests keep honest
- [rule-styleguide-git](../rule-styleguide-git/SKILL.md) - Conventional-commit scaffolding the workflow closes with
