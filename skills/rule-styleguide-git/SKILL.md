---
name: rule-styleguide-git
description: >-
  Use whenever writing, preparing, or validating git commits and pushes. Enforces atomic Conventional Commits with a MANDATORY scope, and covers branches, integration, merge requests, signed commits, history cleanup and recovery.
tags:
  - "styleguide"
  - "git"
  - "commit"
  - "push"
  - "conventional-commits"
  - "atomic"
  - "hooks"
  - "commitlint"
  - "signing"
  - "history"
frameworks: [all]
guardrails:
  - commit-body-wrap
  - commit-dco-trailer
  - commit-no-wip
  - commit-scope-required
  - commit-subject-length
  - commit-subject-pattern
---

# rule-styleguide-git - Atomic Conventional Commits (scope mandatory)

## Commit rule (non-negotiable)

**Every** commit MUST be an atomic Conventional Commit with a scope:

```
<type>(<scope>): <imperative subject>
```

- The `scope` is **always required**. A bare `fix: message` is **rejected**.
- One logical change per commit (**atomic**). No exceptions - not for WIP, not for "fix of fix", not for merge noise.
- This applies to every developer, every branch, every repository in the rule-mcp ecosystem.

The format follows [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Breaking changes map to [Semantic Versioning 2.0.0](https://semver.org/).

## Commit types

| Type       | Use when                                |
| ---------- | --------------------------------------- |
| `feat`     | New user-visible or API feature         |
| `fix`      | Bug fix                                 |
| `refactor` | Internal change with no behavior change |
| `perf`     | Performance improvement                 |
| `docs`     | Documentation only                      |
| `test`     | Tests only                              |
| `chore`    | Maintenance, tooling, deps, config      |
| `build`    | Build system / bundler changes          |
| `ci`       | CI pipeline changes                     |
| `style`    | Formatting, no logic change             |
| `revert`   | Reverting a previous commit             |

The eleven types are this repository's accepted set, following the type discipline of [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). The commit gate checks the same list.

## Commit scope

- The scope is the module, domain, or area the change touches - e.g. `fix(skills): ...`, `feat(router): ...`, `docs(adr): ...`.
- Reuse existing file, module, or package names when they fit. The scope is free-form, not a closed enum: a new area gets its own lowercase scope when the change introduces it.
- Exactly **one scope per commit**. If a change spans multiple areas, split it into multiple commits.
- A scope uses lowercase letters, digits, dots, underscores, or hyphens. The parser rejects empty parentheses and bare types.

Free scopes keep the rule portable: a repository adds areas without editing a scope list. The format still comes from [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

## Commit subject

- Imperative mood: "add", "fix", "remove" - never "added", "fixes", "removing".
- <= 50 characters when possible, hard cap 72.
- No trailing period. Lowercase after the colon unless the first word is a proper noun.

Imperative, short subjects and the 50/72 convention come from [Chris Beams, How to Write a Git Commit Message](https://cbea.ms/git-commit/).

## Commit body and footers

- Add a body **only** when the "why" is not obvious from the subject: non-obvious reasoning, migration notes, linked issues (`Closes #42`).
- Never restate the diff. Wrap at 72 chars, bullets `-` not `*`. The 72-column wrap comes from [Chris Beams](https://cbea.ms/git-commit/).
- **Breaking change**: add `!` after the type/scope (`feat(api)!: ...`) and a `BREAKING CHANGE:` footer describing the migration. The `!` marker and footer are defined by [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/); the major version consequence is [Semantic Versioning](https://semver.org/).
- **DCO trailer**: when the repository uses the Developer Certificate of Origin, sign off every commit with `Signed-off-by: Name <email>`. `git commit -s` adds it. The trailer certifies the author has the right to contribute under the [Developer Certificate of Origin](https://developercertificate.org/); it is not a cryptographic signature.

## Atomic commits

- Split unrelated changes before committing: `git add -p` to stage hunks selectively, or create separate commits/branches.
- Each commit should build and pass its tests on its own (when feasible).
- Never mix concerns in one commit (e.g. a `feat` bundled with an unrelated `chore`).
- A commit is the smallest unit that can be **reviewed**, **reverted**, and **released** safely.

Commit granularity and staging hunks are covered in [Pro Git](https://git-scm.com/book/en/v2).

## Branch names

Same vocabulary as the commit types, so a branch announces its own kind of
change: `feat/`, `fix/`, `refactor/`, `chore/`, `docs/`, `test/`, and `hotfix/`
for the urgent production path. Format is `<prefix>/<short-kebab-description>`.

A `hotfix/` branch starts from the production tag or `main`, carries the smallest
fix, merges back to `main`, and is back-merged to `develop`. It never waits for
the next feature release.

Three names that keep appearing and should not:

- **An author name.** The branch belongs to the change, not the person; the
  author is already in every commit.
- **A bare ticket number.** `1423` requires a second lookup to mean anything.
  Put the id in the description if it helps: `fix/1423-duplicate-invoice`.
- **`update` or `fixes`.** Generic to the point of being no name at all. The
  opposite failure, a name that repeats the whole ticket title, is only slightly
  better.

Git branch mechanics are described in [Pro Git](https://git-scm.com/book/en/v2).

## Branch strategy and integration

This repository uses two long-lived branches: `main` is releasable history, and
`develop` is the integration branch. Feature branches start from `develop` and
squash into `develop`; `develop` advances to `main` by rebase so `main` stays
linear. The same rule applies in any repository that copies this skill: name the
long-lived branches in the repository guide, and do not mix merge modes on one
branch.

- **Squash** a feature branch into `develop`: the review conversation stays in
  the pull request, and each change lands as one atomic commit.
- **Rebase** `develop` into `main`: the release history has no merge bubbles.
- **Merge commit** is allowed only when every commit on the branch is atomic and
  the team agrees to keep the branch commits. Do not squash and merge commits
  in the same repository.

The merge mechanics and rebase workflow come from [Git rebase](https://git-scm.com/docs/git-rebase)
and [Pro Git](https://git-scm.com/book/en/v2).

Where the hosting platform provides a **merge queue**, enable it on protected
branches. The queue tests a queued change against the latest target, runs the
required checks, and lands it only after they pass. If a queued change fails,
fix the branch and requeue it; do not merge around the queue. Manual merges and
queued merges do not share one protected branch.

## Merge requests

- Title follows the same Conventional Commits format, scope included, per [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).
- Description says what changed, why, and how to verify it. Screenshots for UI.
- Squash into `develop`; rebase `develop` into `main`.
- Pipelines green and at least one approval before merge - both, not either.

A pull request or merge request template turns that description into a checklist
a reviewer can expect:

- What changed and why
- Non-goals and risks
- How to verify (commands actually run, screenshots for UI)
- Breaking change and migration
- Linked issue or ticket
- Tests and docs updated

Keep the template in `.github/PULL_REQUEST_TEMPLATE.md` on GitHub, or the
platform's equivalent merge request template. Where the platform supports
**CODEOWNERS**, add `.github/CODEOWNERS`: it routes required reviewers by path,
and a change touching an owned path needs the owner's approval before merge.
GitHub reads CODEOWNERS from the repository root, `.github/`, or `docs/`; GitLab
uses approval rules for the same job.

## Push

- Before pushing: run the pre-push checks, `git pull --rebase` on the target branch, and verify the commit message again.
- Never force-push to `main`/`develop` or shared branches.
- Never push a commit that does not follow this rule - fix it locally first with `git commit --amend` or a new commit.

`git pull --rebase` and rewritten local history are documented in [Git rebase](https://git-scm.com/docs/git-rebase); commit amendment and message flags are in [Git commit](https://git-scm.com/docs/git-commit).

## Signing

Two controls are easy to confuse:

- **DCO sign-off** (`Signed-off-by: ...`, `git commit -s`) certifies the author
  has the right to contribute under the [Developer Certificate of Origin](https://developercertificate.org/).
- **Cryptographic signing** with GPG or SSH proves the commit came from the key
  holder. It satisfies a repository policy that requires verified commits.

Sign commits with GPG or SSH:

```bash
# GPG, for every commit in this repository
git config commit.gpgsign true
git config user.signingkey <gpg-key-id>
git commit -S -m "feat(scope): subject"

# SSH signing instead of GPG
git config gpg.format ssh
git config user.signingkey ~/.ssh/id_ed25519.pub
```

Verify the last commit with `git verify-commit HEAD` or inspect the signature
with `git log --show-signature -1`. A repository can require signed commits on
protected branches as policy; the commit flags are in [Git commit](https://git-scm.com/docs/git-commit).

## Three ways to ignore a file, and which one your case needs

`.gitignore` is one of three, and it only works on files git has never seen.
Answer this first:

```bash
git ls-files --error-unmatch path/to/file   # prints the path: tracked. errors: untracked
```

| Situation                                          | Use                                       | Notes                                                                                 |
| -------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------- |
| Untracked, and the whole team should ignore it     | `.gitignore`                              | Committed, shared, reviewed                                                           |
| Untracked, and it is only your mess                | `.git/info/exclude`                       | Same syntax, never committed. For scratch files nobody else should have to read about |
| Untracked, and it is your mess in every repository | `core.excludesfile`                       | `git config --global core.excludesfile ~/.gitignore_global`                           |
| Tracked, and you keep a local variant on purpose   | `git update-index --skip-worktree <path>` | The override sticks. Undo with `--no-skip-worktree`                                   |

**Adding a tracked file to `.gitignore` does nothing.** It keeps being tracked
and keeps appearing in diffs. Untrack it first, in its own commit, and expect it
to disappear from everyone's checkout when they pull:

```bash
git rm --cached path/to/file
```

**Do not reach for `--assume-unchanged` to hold a local edit.** It is a
performance hint that says nothing here is changing, and git is free to stop
believing it: a pull can clear the flag, and the local secret you forgot about
is staged again. `--skip-worktree` says the difference is deliberate, which is
the thing you actually meant. `git ls-files -v` shows the flags, lowercase `h`
for assume-unchanged and uppercase `S` for skip-worktree. Ignore rules are
described in [Pro Git](https://git-scm.com/book/en/v2).

## Getting work back

Most of what feels lost in git is reachable. `git reflog` lists where HEAD has
been, including the commit a bad reset left unreferenced, so `git reset --hard
<hash>` from that list is usually the whole recovery. It is the first command to
reach for after any destructive mistake, before trying anything cleverer.

### Rebase

`git rebase <base>` replays your commits on top of `<base>`. Use it to bring a
feature branch up to date before review and to straighten local history before a
push. The case that calls for it: a branch has drifted from its target and you
want a linear history. See [Git rebase](https://git-scm.com/docs/git-rebase).

### Rebase --onto

`git rebase --onto <new-base> <old-base> <branch>` moves only the commits after
`<old-base>` onto `<new-base>`. Use it when a branch was stacked on the wrong
base or a commit landed on the wrong branch. Example: `git rebase --onto main
feature-base feature`.

### Revert

`git revert <hash>` creates a new commit that undoes `<hash>`. Use it on shared
branches after a change is pushed: it preserves history instead of rewriting it.

### Reset

`git reset --soft`, `--mixed`, and `--hard` move the branch pointer and change
what is staged. Use it before a push to reshape local commits; after a push,
coordinate first. `--hard` discards working changes, so inspect `git status`
before running it.

### Reflog

`git reflog` shows every position HEAD has held. Use it to recover a commit after
a bad reset, rebase, or branch deletion. Find the hash, then restore it with
`git reset --hard <hash>` or a new branch.

### Worktree

`git worktree add ../hotfix-fix fix/urgent` creates a second checkout that shares
the same repository. Use it to review or hotfix another branch without
shelving current work. Remove it with `git worktree remove ../hotfix-fix`; see
[Git worktree](https://git-scm.com/docs/git-worktree).

### Bisect

`git bisect start` then `git bisect good <known-good>` and `git bisect bad
<known-bad>` binary-searches history for the commit that introduced a
regression. Use it when the cause is not obvious from a diff. End with `git
bisect reset`.

### fixup! and autosquash

A review fix belongs in the commit it fixes:

```bash
git commit --fixup=<hash>
git rebase -i --autosquash <base>
```

`--autosquash` moves the `fixup!` commit next to its target and marks it `fixup`.
An unsquashed `fixup!` commit is not a commit that belongs on the main branch.

### Other tools

| Question                                   | Command                                                      |
| ------------------------------------------ | ------------------------------------------------------------ |
| Who wrote this line and in what change?    | `git blame`, then `git show` on the hash it names            |
| What does this history actually look like? | `git log --graph --oneline --decorate`                       |
| Can I take just this commit?               | `git cherry-pick <hash>`                                     |
| Can I park this and come back?             | `git stash push -m "..."`, `git stash list`, `git stash pop` |
| How do I remove untracked junk?            | `git clean -nd` first, always, then `-fd`                    |

Two cautions. `git reset` and `git rebase` rewrite history, which is safe before
a push and a coordination problem after one. And `git clean -fd` deletes files
git has never seen, so the dry run is not optional. History operations are
described in [Pro Git](https://git-scm.com/book/en/v2).

## Enforcement (make it mechanical)

Do not rely on discipline - enforce with hooks so a violating commit is **rejected**.
Hook installation and wiring belong to [rule-toolchain-husky](../rule-toolchain-husky/SKILL.md);
this skill owns the commit and branch rule itself. In this repository the
`.githooks/commit-msg` hook delegates to the shared validator in
`packages/mcp/core/commit/_rule.js`, so the hook, pre-push and CI agree.

1. **`commit-msg` hook** (no Husky needed) - reject any message without `type(scope):`:

```sh
#!/bin/sh
# .githooks/commit-msg
msg_file="$1"
msg=$(cat "$msg_file")
if ! echo "$msg" | grep -qE '^(feat|fix|refactor|perf|docs|test|chore|build|ci|style|revert)(\([a-z0-9._-]+\)!?): '; then
  echo "ERROR: commit message must be 'type(scope): subject' (scope REQUIRED, e.g. fix(skills): ...)" >&2
  exit 1
fi
exit 0
```

2. **Husky + commitlint** (full validation): see [rule-toolchain-husky](../rule-toolchain-husky/SKILL.md) for setup. Enforce the mandatory scope with `commitlint.config.js`:

```js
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

Do not add a closed scope list; the scope is free-form and a closed list would
reject valid areas. The rule is `scope-empty: never`.

3. **Pre-push validation**: add a `pre-push` hook running `git diff --check` and the linter/tests (see [rule-toolchain-husky](../rule-toolchain-husky/SKILL.md)).

Hook behavior and `commit` flags are documented in [Git commit](https://git-scm.com/docs/git-commit); the commit format is [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

## See also

- [rule-toolchain-husky](../rule-toolchain-husky/SKILL.md) - Git hooks, commitlint, lint-staged setup
- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher

---
