---
name: rule-process-changelog
description: >-
  Use when a project needs a CHANGELOG, when deciding where changelog entries come from, or when one has drifted from the commits. Covers generating it from conventional commits, which commit types earn an entry, and why the release tag is the moment to build it rather than the commit hook.
tags:
  - changelog
  - conventional-commits
  - release
  - versioning
  - automation
  - git
  - keep-a-changelog
frameworks: [all]
guardrails: [changelog-header-generated, changelog-entry-shape, changelog-release-fetch-depth, changelog-omitted-types-stated, changelog-formatter-ignored]
---

# rule-process-changelog - Derive it from the commits, at the tag

## Purpose

A hand-written changelog is a second record of what the commits already say,
and it is the copy without a generator behind it, so it goes stale first. It
also tends to grow into paragraphs that retell an architecture decision, which
is a third copy of something the ADR already holds.

**Generate it from the commits.** The history is structured data when commit
messages are, and `type(scope): subject` is the only prerequisite.

## The prerequisite: every commit is parseable

[rule-styleguide-git](../rule-styleguide-git/SKILL.md) owns the Conventional
Commit rule and the commit hook; the shared rule in `src/core/commit` backs the
`commit-msg` and `pre-push` gates (`rule-mcp commit-lint`). The generator reads
that same rule, so the changelog has no second commit-message parser.

**A documented hook that is not installed is not a hook.** It must be in
`.git/hooks/` (the repository's installer writes the shims) or reached through
`core.hooksPath`; otherwise the first clue is a commit that violates the rule.

## When to generate the changelog

**At the release tag.** Not in a commit hook: every branch would rewrite the
same file from its own history and every merge would conflict, and a rebase
rewrites the hashes each entry names. Generate in the release job, offer
`pnpm changelog` for reading it mid-work, and let the generator's tests gate
behavior. The conflict argument and the checkout details are in
[references/ci-and-checkout.md](references/ci-and-checkout.md).

## Freshness and CI (ADR 119)

Repository policy comes from [ADR 119](../../docs/adr/119-derive-the-next-version-and-the-changelog-from-the-commit-rule.md):

1. **Between tags, do not gate freshness.** The unreleased section moves with
   every commit, so a byte-for-byte check would fail the commit after any
   regeneration; do not fail a pull request solely because Unreleased drifted.
2. **When tags exist, `changelog --check` is a gate.** The committed
   `CHANGELOG.md` must equal a fresh generation: the release job regenerates
   before tagging, and CI verifies with `--check`. A clone with no tags has no
   boundary to check, so the check skips rather than inventing one.
3. **Gate shape always.** Preamble identity and entry-line form stay true
   between commits, and catch the real failure: somebody hand-writing prose
   back into the generated file.

`pnpm changelog` refreshes the file; `node --import ./scripts/alias-hook.mjs
scripts/build/changelog/index.mjs --check` verifies it. The same commit rule
drives the next version through `scripts/build/version/index.mjs --next`.

## Which commit types earn a changelog entry

| Type                                    | Section       |
| --------------------------------------- | ------------- |
| `feat`                                  | Added         |
| `fix`                                   | Fixed         |
| `perf`, `refactor`                      | Changed       |
| `revert`                                | Removed       |
| `docs`                                  | Documentation |
| `chore`, `ci`, `build`, `test`, `style` | **no entry**  |

A changelog that lists a dependency bump is one nobody reads. The dropped types
stay in `git log`, and the generated preamble says which types are left out.

**A breaking change keeps its type's section and carries a mark.** Detect it
from `!` after the scope or `BREAKING CHANGE:` in the body; a breaking feature
is still an addition.

## Keep a Changelog house delta

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
House delta: **Documentation** is an added section for `docs` commits. The
standard **Deprecated** and **Security** sections are not emitted, because no
type in this project's Conventional Commit set maps to them; they are not
invented. `perf` and `refactor` map to Changed and `revert` maps to Removed.

## Releases come from tags

Commits after the newest tag are unreleased; a repository with no tags yet
produces a single unreleased section rather than an empty heading. CI needs a
complete checkout (`fetch-depth: 0`): a shallow clone has no tags and one commit,
so it would describe one commit.

## The entry itself

```
- **installer**: back up before writing (`ade151b`)
- **BREAKING** **api**: the receipt is required (`36016f6`)
```

The scope leads because it tells a reader whether the line concerns them; the
hash makes the entry traceable without making it noisy. **Clean the rendered
subject, never the commit:** history is immutable while the rendered line is
not. Run the same prose pass over the subject as over other published text
(STE100~80: `packages/mcp/core/directive/_ste100.js`).

## A generated file is not formatted by hand

Add `CHANGELOG.md` to the formatter's ignore list beside other generated files.
A formatter that rewrites generated output makes the next generation a diff and
breaks any byte-for-byte check on a file nobody edited.

Two things no automated rule sees: whether the `commit-msg` hook is installed,
and whether a human confirms the release cadence.

---

## See also

- [references/ci-and-checkout.md](references/ci-and-checkout.md) - conflict argument and complete-checkout CI setup
- [rule-styleguide-git](../rule-styleguide-git/SKILL.md) - The commit convention and installed hook this depends on
- [rule-process-npm-release](../rule-process-npm-release/SKILL.md) - The release the changelog is generated for
- [rule-process-adr](../rule-process-adr/SKILL.md) - Where the reasoning behind a change belongs
- [rule-process](../rule-process/SKILL.md) - The process skill index
