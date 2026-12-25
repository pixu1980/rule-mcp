# 312: Library keeps package and API contract while release and changelog move to their owners

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, library, npm, release, changelog, boundary, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-platform-library` is a 258-line skill that links none of the skills whose
content it restates: `rule-process-npm-release`, `rule-process-changelog`,
`rule-styleguide-file-tree`, `rule-toolchain-pnpm`, `rule-process-tdd` and
`rule-styleguide-typescript` are never mentioned. Its publishing section ends
with `pnpm publish` and the comment "Publish to pnpm" (four occurrences including
the Quick Reference), while `rule-process-npm-release` says to publish with
`npm` unless the package relies on `workspace:` or a `beforePacking` hook, and
to use trusted publishing from CI. "Publish to pnpm" is also factually wrong:
pnpm publishes to the npm registry. Its changelog section teaches hand-writing
`CHANGELOG.md`, while `rule-process-changelog` says the file is generated at the
release tag from commits, never formatted by hand, and ignored by the formatter.
Both cannot be true. The file tree, testing, core rules and monorepo notes repeat
other owners too.

## Decision

`rule-platform-library` keeps the package surface and the library-specific core:
the public API contract (deliberate exports, deprecation policy, breaking-change
rules, semantic-version language), the dual ESM/CJS build, the `exports` map and
sub-path exports with their condition order, tree-shaking (`sideEffects: false`,
the barrel trade-off above about 50 exports) and the monorepo consumer note.

The rest belongs to its named owners:

- `rule-process-npm-release` owns publishing, trusted publishing, provenance and
  the release command. The library section becomes one link and never carries a
  local publish step or `pnpm publish`.
- `rule-process-changelog` owns `CHANGELOG.md` generation and format. The format
  block becomes one link and a guardrail keeps hand-written instructions out.
- `rule-styleguide-file-tree` owns the folder layout and the one-barrel-per-folder
  convention. The library tree section becomes one link.
- `rule-toolchain-pnpm` owns pnpm and workspaces; the library keeps only the
  consumer note for a package used from a monorepo.
- `rule-process-tdd` owns testing and coverage; `rule-styleguide-typescript` owns
  JSDoc and declaration typing. The library points at both instead of restating
  them.

The sentence that decides a disputed case: **if the question is what the package
exports, how a consumer imports it, or how the package is built and tree-shaken,
it belongs to `rule-platform-library`; if it is how the artifact is published,
how its changelog is made, how its files are arranged, how workspaces are
configured, how it is tested or how its types are documented, it belongs to the
owner named above.** Core rules collapse to what this skill owns plus pointers
that name those owners.

## Consequences

Two contradictions with real consequences disappear: no library advice teaches a
local publish that bypasses trusted publishing, and no library advice teaches
hand-writing a generated changelog. The skill becomes a thin package/API umbrella
that delegates the rest to the skills that own it. The library keeps its reason
to exist: nothing else in the catalog owns what the exported surface promises
over time. The router and dispatcher rows move the publishing question to
`rule-process-npm-release` and the package-shape question here.

## What would end this

`rule-process-npm-release` or `rule-process-changelog` stops owning its process,
or the library skill grows back a release or changelog section that duplicates
another skill.

## Alternatives Considered

1. Keep publishing and changelog in the library skill (rejected: the two owners
   say the opposite, and the local publish step contradicts trusted publishing).
2. Merge the library skill into `rule-toolchain-pnpm` (rejected: pnpm is the
   package manager; the public API contract and dual build are library surface).
3. Keep the duplicated core rules and file tree (rejected: they drift from the
   styleguide and file-tree owners with no way to tell which copy is current).
