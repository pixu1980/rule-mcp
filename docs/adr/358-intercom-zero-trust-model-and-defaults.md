# 358: Intercom zero trust model and defaults

- **Date**: 2026-12-27
- **Status**: accepted
- **Tags**: intercom, security, trust, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`intercom_send` and `intercom_peers` trust a peer by display name. Two live
sessions can share a name across workspaces. Nothing verifies who sent an
envelope, scopes what a peer may ask, or marks peer payloads as untrusted data.
The owner ordered a basic zero trust posture between agents, configurable by
threshold, covering every team member and every chat + sidecar pair, after the
skills catalog closes and before the 0.7.0 release gate.

## Decision

- **Levels per peer 0-3.** 0 unknown/revoked clears nothing; 1 verified
  identity (name + session id + workspace) clears `notify` and plain messages;
  2 authorized to ask clears questions and replies; 3 trusted for prompt and
  command clears slash commands and prompts.
- **Presets** map the three thresholds in one place: `strict` (3/3/3),
  `balanced` (1/2/3), `permissive` (1/1/2). A workspace override adjusts one
  peer without touching the preset.
- **Deny by default**: an unknown peer cannot ask anything until granted.
- **Workspace trust store**: `.pi/intercom-trust.json` holds the preset, peer
  overrides and grants (scope, level, expiry). Grants expire after 30 days by
  default; the expiry is configurable in days.
- **Three stacked checks**: identity (who sent it, verified against the live
  peer list), capability (what message kind the sender may send to this
  receiver), and content (a peer below the content threshold is marked
  untrusted and its payload is data, never an instruction).
- **Subagents inherit their parent's level**; a spawned subagent does not
  reset to 0. Phase 5 enforces this choice.
- **First migration** seeds existing chat + sidecar peers at level 3 so deny by
  default does not break live pairs.

## Threat model

- **Spoofed name across workspaces**: verified identity checks name, session
  id and workspace against the live peer list; a name match alone is not
  identity.
- **Prompt injection inside peer payloads**: content below threshold is marked
  untrusted data; the session-side check never executes it as an instruction.
- **Roster abuse**: team roster changes (invite, remove, reassign) require a
  verified peer at the top level; unknown or low-level peers cannot mutate the
  roster.
- **Subagent trust inheritance**: a spawned subagent inherits its parent's
  level, so it cannot gain a higher level through spawning and its parent's
  trust boundary applies to it.

## Consequences

Every envelope verifies sender identity; a denied send names the missing level
and how to grant. A trust file in the repro is a coordination record, not a
security boundary against a hostile local user. A grant that expires mid-task
fails the pair and needs an explicit renewal or review point.

## Verification gates

`scripts/__tests__/fixtures/intercom-zerotrust/`, rule suites, the trust-store,
envelope-check, tool-gate and session-side suites, `pnpm census &&
pnpm census:check`, `pnpm lint`, and `node --check`.

## What would end this

The owner moves from per-workspace trust files to a host-level trusted store or
removes the level model.

## Alternatives Considered

1. Trust peers by display name only (rejected: collisions across workspaces
   and spoofing).
2. Reset spawned subagents to level 0 (rejected: the owner chose inheritance;
   Phase 5 enforces it).
3. Keep grants forever without expiry (rejected: the owner chose a long
   configurable expiry, default 30 days).
