# 301: Free commit scope and message guardrails owned by the git skill

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, git, guardrails, commit-msg, hook, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The commit rule lives in `packages/mcp/core/commit/_rule.js`: `type(scope): subject`, with eleven accepted types. The git skill teaches a free-form scope, but an earlier commitlint example showed a closed `scope-enum`. The `commit-msg` hook delegates to `rule-mcp commit-lint --msg-file`, which previously checked only the base subject. The plan adds six message guardrails, including the DCO trailer. ADR 164 removed the DCO sign-off requirement when the repository had a single maintainer. Where a future commit rule lives, and whether the scope is a closed list, were both open.

## Decision

The scope is mandatory and free-form: `scope-empty: never`, with no closed `scope-enum`. A scope uses lowercase letters, digits, dots, underscores, or hyphens, and the eleven types stay in the shared core rule.

`rule-styleguide-git` owns six message guardrails in `skills/rule-styleguide-git/guardrails/`: `commit-subject-pattern`, `commit-scope-required`, `commit-dco-trailer` (Tier A), and `commit-subject-length`, `commit-body-wrap`, `commit-no-wip` (Tier B). `.githooks/commit-msg` stays a thin delegate: `rule-mcp commit-lint --msg-file` loads the winning skill layer for `rule-styleguide-git` and runs the guardrails after the base subject rule. Range and push modes keep the base subject check. A future commit rule goes into the skill guardrails, not into a hook script.

The skill mirror of the type list and subject pattern is locked to core `_rule.js` by a test, so the two copies cannot drift. The DCO guardrail re-adds the `Signed-off-by` requirement enforced by the `commit-msg` hook; this supersedes ADR 164, and `CONTRIBUTING.md` states the requirement. Hook installation stays with `rule-toolchain-husky`.

## Consequences

Commit scopes stay free, so a new module or area needs no enum edit. The six message rules travel with the skill layer and apply to the commit-message path without changing the hook file. `rule_tool_check` skips them when a file name is not a commit message. The `commit-no-wip` rule allows `fixup!` on feature branches and blocks WIP or `fixup!` on `main`. The repository now requires DCO sign-off on new commits; the earlier no-DCO policy is superseded.

## What would end this

A guardrail engine mode that carries message rules directly, DCO removal by a later decision, or a closed scope list adopted with a clear owner decision.

## Alternatives Considered

1. Closed `scope-enum` in commitlint (rejected: valid areas such as plans and site were rejected).
2. Duplicate the six rules inside `.githooks/commit-msg` (rejected: hook scripts in every repository would drift from the skill).
3. Keep ADR 164 and drop `commit-dco-trailer` (rejected: the plan makes it a Tier A guardrail).
