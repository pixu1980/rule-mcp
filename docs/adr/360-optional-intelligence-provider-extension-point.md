# 360: Optional intelligence provider extension point

- **Date**: 2026-12-31
- **Status**: accepted
- **Tags**: providers, extension-point, mcp
- **Author**: Emiliano Pisu <emiliano.pisu@webidoo.com>

## Context

RuleMCP 0.6.0 had no registry for external providers: skills load through static imports, guardrails are skill-owned, and cache, telemetry flight and session checkpoints have no injected provider contract. ADR-009 of the Design Intelligence Layer requires an optional provider with shared retrieval, cache, events and handoff, lazy load and no silent degradation.

## Decision

Add packages/mcp/core/providers with manifest validation against a closed field set, an explicit entry point allowlist, host contract major 1 negotiation, capability intersection, a host wrapper that exposes only present methods, a lazy provider wrapper that fails closed with the shared error envelope, and a registry that registers without initializing. No tool surface changes and no behavior change when no provider is registered.

## Consequences

Hosts can register design-intelligence over injected contracts. Missing or incompatible providers leave routing untouched. Wiring into router, tool cache, flight recorder, sessions and approvals follows as separate changes; disposal resets lazy state. Entry points are never imported from the manifest: the allowlist is the only trust anchor.

## What would end this

A host needs a contract surface outside manifest validation, entry-point allowlisting or host major 1 negotiation, or a provider protocol that cannot use the shared error envelope.

## Alternatives Considered

1. Wait for a plugin system upstream without a contract
1. Resolve provider entry points directly from manifest paths
