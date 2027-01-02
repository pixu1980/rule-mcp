# 72 - close feature of TokenSave branch pruning

Branch: `main`
Date: 2027-01-01

## Summary

The TokenSave branch pruning feature is closed. The feature is merged on main at `1ca6a2b3`. Commit `93f54583` adds the feature. The changelog refresh is `1ca6a2b3`. ADR 365 records the decision.

## What changed

- `packages/mcp/core/tokensave/_prune.js` adds `pruneBranches` and runs `tokensave branch gc` with a silent fallback.
- The tracked hooks and the generated hook body run `tokensave branch gc` after `tokensave sync`.
- The sync adapter, `_surface.js` and the tokensave barrel expose the prune.
- The central `core/git/_run.js` runner and the direct git call sites prune after each git call.
- Wired call sites: `core/git/_run.js`, `git-hooks`, `ignore`, `docs-numbering`, `docs/adr-pending`, `self-update`, `session`, `secrets`, `tools/adr`, `tools/fix`, `tools/handoff`, `tools/handon`, `tools/state` and `cli/guard/_staged.js`.
- Tests cover hook call order, missing binary, failing gc, guard drift, the git helpers and the sync adapter.
- The new tests failed before the implementation and passed after it.

## Decisions

- ADR 365: run `tokensave branch gc` after every sync and every rule-mcp git interaction.
- The shell hooks and the Node helper use one silent fallback. Failure exits 0 and never blocks a commit or tool call.
- The prune skips when the graph is absent, `RULE_MCP_NO_TOKENSAVE=1` or `RULE_MCP_HOOK_NO_SIDE_EFFECTS=1`.

## Repo state snapshot

- Release: v0.7.1 is published on 2026-12-31. Tag commit `3504e4ea`, Release run `52985173176`.
- Plans: ADRs 361-364 record the closed families. Handoff 71 records the closeout.
- Open pull requests: #30 and #28 wait for their authors. Issue #29 depends on #30. Issue #27 is deferred.
- Security: CodeQL has 28 total alerts and 0 open. Dependabot has 0 open.
- Secret scanning and push protection are enabled. Non-provider patterns and validity checks wait for the owner.
- Homebrew tap `pixu1980/homebrew-rule-mcp` waits for the owner.
- CI run `53197945940` and CodeQL run `53197945986` are green on `1ca6a2b3`.

## Verification

`node scripts/ci/run-tests/index.mjs all` passed with 5077 tests, 5073 pass, 0 fail and 4 skipped. `pnpm lint` passed with 0 errors and 50 warnings. Census, changelog, Prettier on tracked changes and docs-scan passed.

## Next steps

- PR #30: adapt the MCP stdio transport to the prune when it merges.
- Release: the owner decides the v0.7.2 timing.
- Owner actions: enable the two secret scanning toggles and publish the Homebrew tap.

## Resume Prompt

This file is `docs/handoff/72-close-feature-tokensave-branch-prune.md`. Read ADR 365 for the branch pruning decision. Wait for the owner decision on v0.7.2 and owner actions, or adapt the prune for PR #30 when it merges.
