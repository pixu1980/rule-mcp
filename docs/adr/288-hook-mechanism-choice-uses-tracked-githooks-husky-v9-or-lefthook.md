# 288: Hook mechanism choice uses tracked .githooks, Husky v9 or lefthook

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, husky, git-hooks, commitlint, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Projects need Git hooks, but one mandatory tool fights repositories that already version their hooks or run hooks across many languages. Setting core.hooksPath per repository also silences a global hooks path, because git honors exactly one hooks path.

## Decision

State a decision rule per project shape, not one mandatory tool. Repositories that want no hook dependency use tracked .githooks/ plus an installer that writes shims into .git/hooks/. Projects already in the Husky ecosystem use Husky v9 with prepare: husky, lint-staged and commitlint with scope-empty never. Hooks that must be fast across many languages use lefthook. keep core.hooksPath unset. Hooks are a local convenience and CI is the authoritative gate. Guard the shapes with husky-commitlint-scope, husky-lint-staged-scope and husky-hooks-present.

## Consequences

A repository picks the mechanism that matches its shape and keeps hooks versioned or installed accordingly. A commit without a scope is rejected by commitlint. A global hooks path stays alive beside repository hooks. CI remains the gate that --no-verify and HUSKY=0 cannot skip.

## What would end this

A hook manager replaces both Husky and lefthook. Git changes how hook paths chain.

## Alternatives Considered

1. One mandatory Husky setup (rejected: fights repositories already versioning hooks or running multi-language hooks). core.hooksPath per repository (rejected: silences a global hooks path).
