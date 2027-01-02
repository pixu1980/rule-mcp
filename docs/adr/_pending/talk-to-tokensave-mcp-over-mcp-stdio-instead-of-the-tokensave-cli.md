# Pending: Talk to tokensave-mcp over MCP stdio instead of the tokensave CLI

- **Date**: 2026-12-16
- **Status**: accepted
- **Tags**: tokensave, mcp, architecture, transport
- **Author**: Andrea Tontini <andreatontinidev@gmail.com>
- **Supersedes**: the CLI transport clauses of ADR 271

## Context

TokenSave 8 extracted its MCP server and savings registry into tokensave-mcp. The adapter spawned the `tokensave tool`, `init`, `sync` and `gain` CLI subcommands for every call, and ADR 271 kept that transport until TokenSave published a persistent one with a stable lifecycle. tokensave-mcp 0.2.7 adds `tokensave_init`, `tokensave_sync` and `tokensave_gain`, so every command rule-mcp needs is now an MCP tool.

## Decision

Speak MCP over stdio with the official SDK client, preferring `tokensave-mcp serve` and falling back to `tokensave serve`. Pool one session per executable and project, declare the `roots` capability and answer `roots/list` with that project, because the lifecycle tools write only inside the served project or a client root. Classify every result by kind (`tool`, `unsupported`, `malformed`, `transport`) so callers keep the per-capability fallbacks of ADR 271. Use `tokensave_init` for `rule-mcp init`, `tokensave_sync` after writes and in the git hooks (through `rule-mcp tokensave-sync`), and `tokensave_gain` for the savings ledger, falling back to the `tokensave_status` counters. Run `tokensave init` and `tokensave sync` only when the server does not define the lifecycle tool, from `core/tokensave/_legacy-cli.js`. Stale branch database cleanup still uses `tokensave branch gc` when the CLI is available.

## Consequences

Positive: graph work, index creation, refreshes and savings reporting all use the MCP protocol; burst calls reuse a session; a host with no `tokensave` CLI on PATH works once it ships tokensave-mcp 0.2.7. The git hooks need `rule-mcp` on PATH instead of `tokensave`, and hooks an earlier rule-mcp generated are upgraded in place. Negative: synchronous callers route through an unref'd worker thread, and until the released TokenSave hosts ship tokensave-mcp 0.2.7 the legacy module still runs the CLI on their behalf.

## What would end this

tokensave-mcp changes its stdio serve startup contract or its lifecycle tool contract, or ships an in-process Node binding that removes the stdio hop.

## Alternatives Considered

1. Keep shelling out to `tokensave tool`, `sync` and `gain`: rejected because hosts with only tokensave-mcp lack those CLI subcommands.
1. Require tokensave-mcp 0.2.7 exclusively without the CLI fallback: rejected while the released TokenSave CLI (8.0.0-rc.6) still serves tokensave-mcp 0.2.6, which has no lifecycle tools.
1. Detect lifecycle support from `tools/list`: rejected because the core toolset defers the lifecycle area, so an absent name does not mean an absent tool; the server's `unknown tool` answer does.
