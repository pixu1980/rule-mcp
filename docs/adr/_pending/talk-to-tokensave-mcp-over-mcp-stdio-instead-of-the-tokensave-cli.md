# Pending: Talk to tokensave-mcp over MCP stdio instead of the tokensave CLI

- **Date**: 2026-12-15
- **Status**: accepted
- **Tags**: tokensave, mcp, architecture, transport
- **Author**: Andrea Tontini <andreatontinidev@gmail.com>

## Context

TokenSave 8 extracted its MCP server and savings registry into tokensave-mcp. The adapter still spawned tokensave tool, sync, and gain CLI subcommands, ignored MCP isError flags, and rejected v8 indexes.

## Decision

Speak MCP over stdio with the official SDK client, preferring tokensave-mcp serve and falling back to tokensave serve. Bridge synchronous callers through a worker thread, reject isError or empty envelopes, report the actual session and ledger counters from tokensave_status, and accept v7 and v8 indexes. Keep explicit index initialization and synchronization on the optional CLI until TokenSave exposes equivalent MCP operations.

## Consequences

Positive: graph queries, edits, and stats use the MCP protocol, burst calls reuse sessions, and tool errors fall back safely. A standalone executable is not shipped with the current Rust library release, so existing installations use tokensave serve. Negative: synchronous callers route through an unref'd worker thread.

## What would end this

tokensave-mcp changes its stdio serve startup contract or ships an in-process Node binding that removes the stdio hop.

## Alternatives Considered

1. Keep shelling out to tokensave tool, sync, and gain: rejected because hosts with only tokensave-mcp lack those CLI subcommands.
1. Require tokensave-mcp exclusively without fallback: rejected so existing TokenSave 7 and 8 CLI installs keep working through tokensave serve.
