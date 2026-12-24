# Changelog CI and checkout

## Why the release tag, not a commit hook

The tempting place to regenerate the file is a `pre-commit` hook. Every branch
would rewrite the same file from its own history and conflict on every merge;
the hook runs before the commit exists, so each commit ships the changelog of
its parent; and a rebase rewrites every hash the entries named. A changelog
answers "what changed between 1.1 and 1.2" for the reader installing the package,
so it changes once per release instead.

| Moment           | What goes wrong                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit`     | Every branch rewrites the same file from its own history, so every merge conflicts                                        |
| `pre-commit`     | The hook runs before the commit exists, so each commit ships the changelog of its parent                                  |
| `pre-commit`     | A rebase rewrites every hash, so every entry it generated is wrong afterwards                                             |
| End of a session | Session cadence and release cadence differ; ten sessions before a release is ten commits, one session across ten releases |
| **Release tag**  | Every commit exists, hashes are final, the file changes once per release                                                  |

## Complete checkout

A shallow clone has no tags and one commit, so the generator would describe one
commit. History-reading jobs need full history:

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
  with:
    fetch-depth: 0
    persist-credentials: false
- name: Check the changelog when tags define the boundary
  run: |
    if git tag --list | grep -q .; then
      node --import ./scripts/alias-hook.mjs scripts/build/changelog/index.mjs --check
    else
      echo "no tags in this clone; the changelog boundary is undefined, skipping"
    fi
```

Without tags, the boundary is undefined and the check skips rather than
inventing one (ADR 119). With tags, `--check` gates byte-identity: the
committed `CHANGELOG.md` must equal a fresh generation. Between tags, the
unreleased section moves with every commit, so CI gates shape instead of
freshness.
