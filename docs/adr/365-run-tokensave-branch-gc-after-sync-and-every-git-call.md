# 365: Run TokenSave branch gc after sync and every git call

- **Date**: 2027-01-01
- **Status**: accepted
- **Tags**: tokensave, git, hooks, prune, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

TokenSave keeps one database per tracked git branch. A deleted branch leaves its database behind, so the store grows with branch state that git no longer has. The owner chose `tokensave branch gc` as the cleanup command. The owner also required that cleanup after every sync and every rule-mcp git interaction.

The sync hooks and the adapter run in different places. A missing binary or a failing cleanup must never block a commit or a tool call. The fix must keep the same silent fallback in the shell hooks and in the Node adapter.

## Outcome

- The tracked hooks `post-commit`, `post-merge` and `post-rewrite` and the generated sync hook body run `tokensave branch gc` after `tokensave sync`.
- `packages/mcp/core/tokensave/_prune.js` exports `pruneBranches` and `pruneTokensaveBranches`. The sync adapter calls it after a successful sync.
- The central git runner `packages/mcp/core/git/_run.js` and the direct git call sites run the prune after each git call.
- `packages/mcp/core/tokensave/_surface.js` declares the `branch` command. `packages/mcp/core/tokensave/index.js` exports the prune helper.
- Tests cover the hook call order, missing binary, failing gc, guard drift, the git helpers and the sync adapter.
- The feature shipped in commit 93f54583. The changelog refresh is 1ca6a2b3 on main.

## Decision

Run `tokensave branch gc` after every TokenSave sync and after every rule-mcp git interaction. Use the shared `_prune.js` helper for Node callers and the shared `SYNC_HOOK_GUARDS` block for shell hooks.

The prune skips when the graph is absent. It also skips when `RULE_MCP_NO_TOKENSAVE=1` or `RULE_MCP_HOOK_NO_SIDE_EFFECTS=1`. A missing binary or a failing gc returns a silent failure and never blocks a commit or tool call.

## Consequences

The branch store no longer keeps databases for deleted branches after a sync or git call. Shell hooks and Node callers share one command and one skip policy. The central git runner covers all later callers that use `core/git`.

The prune adds one short subprocess after each git interaction when a graph exists. The cost stays bounded by the 30-second timeout in `_prune.js`. The fallback keeps normal work available without TokenSave.

## What would end this

A change to the TokenSave branch storage model, or a transport that replaces the CLI branch command, reopens this decision. PR #30 adds an MCP stdio transport and must keep the same prune rule. A later change that removes the silent fallback or drops ad-hoc git call sites reopens it too.

## Alternatives Considered

1. Run `tokensave branch gc` only in the three hooks (rejected: tools also run git outside the hooks).
2. Run it only in the Node adapter and skip the hooks (rejected: commits, merges and rewrites move git state before any adapter call).
3. Fail the commit or tool call when gc fails (rejected: cleanup is best effort and a missing binary must not block work).
