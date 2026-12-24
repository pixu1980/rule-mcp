---
name: rule-toolchain-husky
description: >-
  Use when setting up Git hooks with Husky. Covers commit hooks, pre-push validation, lint-staged, commitlint, and CI-friendly configuration.
tags:
  - "husky"
  - "git-hooks"
  - "lint-staged"
  - "commitlint"
  - "pre-commit"
  - "toolchain"
  - "quality"
frameworks: [all]
guardrails: [husky-commitlint-scope, husky-lint-staged-scope, husky-hooks-present]
---

# rule-toolchain-husky - Git Hooks & Commit Quality

## Overview

Husky manages Git hooks for your project. Combined with lint-staged and commitlint, it enforces code quality and commit conventions before code reaches CI.

## Choosing the hook mechanism

| Project shape                                                           | Mechanism                                                                   |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Repository that wants no hook dependency, hooks versioned with the code | Tracked `.githooks/` plus an installer that writes shims into `.git/hooks/` |
| Project that already uses the Husky ecosystem                           | Husky v9 plus lint-staged                                                   |
| Hooks that must be fast across many languages                           | lefthook, as an alternative with a config file                              |

`core.hooksPath` is the option this skill does not take: git honors exactly one hooks path, so setting it per repository silences a global one. The tracked `.githooks/` path installs shims into `.git/hooks/` instead; this repository runs that installer from `prepare`.

## Installation

```bash
pnpm add -D husky lint-staged @commitlint/cli @commitlint/config-conventional
pnpm exec husky init
```

`husky init` creates `.husky/` with a sample `pre-commit` hook and sets `"prepare": "husky"` in `package.json`, so every install wires the hooks. In v9 a hook file is plain POSIX shell commands: no shebang and no sourcing `_/husky.sh`, which is the v8 shape v9 dropped.

## Configuration

### lint-staged

lint-staged hands the hook only staged files, which is what keeps a commit fast. Use the linter the project already runs, and `--fix` only where the tool rewrites the file.

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["biome check --fix", "biome format --write"],
    "*.{json,md,yaml}": ["biome format --write"],
    "*.css": ["biome check --fix"]
  }
}
```

### commitlint

The repository rule is `type(scope): subject` with a mandatory scope (see [rule-styleguide-git](../rule-styleguide-git/SKILL.md)). `scope-empty` at `[2, "never"]` rejects a bare `fix:` message, and `type-enum` carries the same eleven accepted types.

```javascript
// commitlint.config.js
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-empty": [2, "never"],
    "type-enum": [2, "always", ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"]],
    "subject-case": [2, "never", ["start-case", "pascal-case"]],
    "header-max-length": [2, "always", 72],
  },
};
```

commitlint does not check the DCO trailer. A project that requires `Signed-off-by` adds its own `commit-msg` step or commits with `git commit -s`.

### Hook files

```bash
# .husky/pre-commit
pnpm exec lint-staged
```

```bash
# .husky/commit-msg
pnpm exec commitlint --edit "$1"
```

```bash
# .husky/pre-push
pnpm lint
git diff --check
pnpm test
```

The split keeps commits quick and pays the full suite once per push: `pre-commit` runs lint-staged on staged files, `commit-msg` checks the message, and `pre-push` runs the linter, `git diff --check` and the tests. Add other hooks only when a project needs them.

## Skipping hooks (HUSKY=0)

`HUSKY=0 git commit ...` disables the hooks for one command; `export HUSKY=0` disables them until `unset HUSKY`. Set `HUSKY: 0` in CI or containers so `prepare` installs nothing there. When production installs skip devDependencies, use `"prepare": "husky || true"` or a `.husky/install.mjs` guard that exits on `NODE_ENV=production` or `CI=true`.

## CI parity

Hooks are a local convenience. Run the same checks in CI as the authoritative gate, so `--no-verify` or `HUSKY=0` skips convenience and never the real gate.

## Alternative: lefthook (faster, Rust-based)

For teams that want faster hook execution, use lefthook instead of Husky:

```yaml
# lefthook.yml
pre-commit:
  commands:
    lint:
      glob: "*.{ts,tsx}"
      run: pnpm biome check --fix {staged_files}
    format:
      glob: "*.{ts,tsx,json,md}"
      run: pnpm biome format --write {staged_files}
commit-msg:
  commands:
    commitlint:
      run: pnpm exec commitlint --edit {1}
```

## See also

- [rule-styleguide-git](../rule-styleguide-git/SKILL.md) - The commit rule: `type(scope): subject`, scope mandatory
- [rule-toolchain-biome](../rule-toolchain-biome/SKILL.md) - Linting & formatting
- [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) - Repo conventions
- [rule-mcp](../rule/SKILL.md) - Central skill index
