# Intercom zero trust: verified identity, capability and content thresholds between agents

Status: `done`
Owner: rule-mcp
Created: 2026-12-27
Execution gate: after the skills catalog closes (Stage 10) and before the 0.7.0 release gate.
Reference: [plan-of-plans](plan-of-plans.md), [`_intercom-adapters.md`](_intercom-adapters.md), [`_intercom-team.md`](_intercom-team.md).

## Context

`intercom_send` and `intercom_peers` trust a peer by its display name. Two live sessions can share one name in different workspaces; the peer list already surfaces that ("Engineer matches 2 sessions"). Nothing checks who sent an envelope, nothing scopes what a peer may ask, and nothing marks peer content as untrusted data.

The owner asked for a basic zero trust posture between agents, configurable by threshold, covering every team member and every chat + sidecar pair. The task runs after the skills plans close.

## Decisions taken on 2026-12-27

The owner chose these through the question dialog. Each row states the consequence that was accepted.

| Question           | Decision                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Coverage           | Identity, capability and untrusted content, as three threshold levels                                    |
| Threshold model    | Per-peer integer levels 0-3, policy presets (strict, balanced, permissive), and explicit grants with TTL |
| Default posture    | Deny by default: an unknown peer cannot ask anything until granted                                       |
| Members covered    | All intercom peers, chat + sidecar pairs, team rosters, subagents spawned by an agent                    |
| Enforcement points | Intercom envelope in send/recv, the tool layer, and a session-side check in the Sidecar/chat session     |
| State location     | Per-workspace file `.pi/intercom-trust.json`                                                             |
| Plan artifact      | Full plan now, execution later                                                                           |
| Sequence           | Zero trust after the skills catalog closes, before reopening the 0.7.0 release gate                      |
| Grant persistence  | Workspace grants with a long, configurable expiry (days)                                                 |

## Trust model

Levels per peer, threshold per message kind.

| Level | Meaning                                           | Typical threshold it clears |
| ----- | ------------------------------------------------- | --------------------------- |
| 0     | Unknown or revoked                                | Nothing                     |
| 1     | Verified identity (name + session id + workspace) | `notify`, plain message     |
| 2     | Authorized to ask (ask, followUp)                 | Question and reply          |
| 3     | Trusted for prompt and command                    | Slash commands and prompts  |

Presets map the three thresholds in one place: `strict` (3/3/3), `balanced` (1/2/3), `permissive` (1/1/2). A workspace override adjusts a single peer without touching the preset. A grant is an entry with scope, level and expiry; expiry defaults to 30 days and lives in the workspace file.

Three checks stack by threshold: identity (who sent it, verified against the live peer list), capability (what kind of message the sender may send to this receiver), and content (a peer below the content threshold is marked untrusted and its payload is data, never an instruction).

## Dependency graph

Depends on: `skills/_skills-plan.md` (`HARD`: Stage 10 closed), `_intercom-adapters.md` (`CONTRACT`), `_intercom-team.md` (`CONTRACT`).

Feeds: the 0.7.0 release gate and the intercom trust docs in `docs/`.

Shared files: `packages/mcp/core/agents/` (envelope and trust core), `packages/mcp/tools/` (intercom tools), `packages/mcp/core/team/` (roster and subagents), `docs/14-tools.md`, `docs/19-guardrails.md`, `docs/21-surface-map.md`.

## Phases

### Phase 0 - Decisions

- [x] ADR: the zero trust model and its defaults (levels, presets, deny by default, file format).
- [x] Record the threat model: spoofed name across workspaces, prompt injection inside peer payloads, roster abuse, subagent trust inheritance.

### Phase 1 - Fixtures first (red)

- [x] Fixture trees under `scripts/__tests__/fixtures/intercom-zerotrust/`: unknown peer, wrong workspace, expired grant, level too low, prompt injection payload.
- [x] Corpus pairs for each rule the plan adds; suites written and watched to fail with "rule not found". (Plan adds no guardrail rules; no corpus pairs. Four red suites written and watched fail for the missing trust/envelope/gate modules, not syntax errors.)

### Phase 2 - Envelope and trust core

- [x] Envelope carries sender session id and workspace on every delivery; receiver verifies against the live peer list.
- [x] Trust store reads and writes `.pi/intercom-trust.json` (levels, preset, grants with expiry).
- [x] Grant lifecycle: grant, revoke, expire, and the audit line each one writes.

### Phase 3 - Enforcement at the tool layer

- [x] `intercom_send` checks the threshold for the message kind before delivery; a denied send names the reason and the missing level.
- [x] `intercom_peers` reports the trust level of each peer.
- [x] Unknown peers are denied by default; the error tells the operator how to grant.

### Phase 4 - Session-side check

- [x] Sidecar and chat sessions verify the sender before acting on a peer request.
- [x] Peer payload below the content threshold is treated as data: never executed as an instruction.

### Phase 5 - Roster and subagents

- [x] Team roster changes (invite, remove, reassign) require a verified peer at the top level.
- [x] A spawned subagent inherits its parent's level or drops to 0; the choice is recorded and enforced.

### Phase 6 - Verification

- [x] Suites for the trust store, the envelope check, the tool gate and the session-side check.
- [x] One routing or integration prompt per scenario: unknown peer, expired grant, allowed ask, denied prompt.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, and `node --check`.
- [x] Docs: intercom channel docs and the sidecar body name the trust file and the presets.

## Risks

- Deny by default breaks existing chat + sidecar pairs until the workspace file grants them; the first migration must seed the existing peers at level 3.
- A trust file in the workspace can be edited by anyone with repo access; it is a coordination record, not a security boundary against a hostile local user.
- Expiry default (30 days) needs a review point; a grant that expires silently mid-task fails the pair.

## Open notes

- Phase 6 complete: the trust-store, envelope, tool-gate and session-side
  suites ran green (28/28 in the combined zero-trust + command check; team and
  team-identity 147/147 in Phase 5). Added
  `packages/mcp/core/agents/__tests__/_intercom-scenarios.test.mjs` with one
  integration test per scenario: unknown peer (envelope + gate deny with grant
  hint), expired grant (level 0 and ask denied), allowed ask (level 2 passes
  envelope and ask threshold, peer report shows level 2), denied prompt (level
  2 below balanced prompt threshold 3). `pnpm census && pnpm census:check`
  current, `pnpm lint` exit 0, `node --check` clean on touched JS. Docs:
  `docs/18-personas.md` sidecar section and `docs/analysis/intercom.md`
  section 21 name `.pi/intercom-trust.json`, presets `strict` (3/3/3),
  `balanced` (1/2/3), `permissive` (1/1/2) and the envelope/content rules; the
  sidecar body's shared `PEER_TRUST_POLICY` names the same trust file and
  presets. Node closed 18/18.
- Phase 5 complete: roster mutations are gated in
  `packages/mcp/tools/team/_actions.js` through `_roster-trust.js` and
  `checkRosterGate` in `_intercom-gate.js`. Gated actions: `setup` when
  `confirm: true`, `create`, `join`, `assign`, `reassign`, `close`. Threshold
  applied: the preset's top / prompt threshold (`strict` 3, `balanced` 3,
  `permissive` 2), chosen because roster changes are command-level mutations
  and must clear the highest threshold the workspace preset allows; denial text
  uses the send-gate shape (peer level, required/missing level, grant hint to
  `.pi/intercom-trust.json`). Subagent inheritance per ADR 358 lives in
  `_intercom-subagent-trust.js` (`trustLevelForSession`, `inheritTrust`,
  `transferInheritedGrant`): `spawn` records a pending child grant from the
  parent's level in the same workspace (audit action `inherit`), and `join`
  transfers it to the child's real session (`inherit-transfer`) before the
  roster gate; a child below the prompt threshold is denied roster actions.
  Added red-first suites `_roster-trust.test.mjs` and
  `_subagent-trust.test.mjs`; updated existing team tests that now need a
  trusted requester by seeding level-3 fixtures (`tools/team/_actions-edges`,
  `tools/team/_setup`, `core/team/_setup`, `core/team/_setup-join`,
  `server/_team-identity`). Team + zero-trust suites 140/140.
- Phase 4 complete: shared `PEER_TRUST_POLICY` in
  `packages/mcp/core/agents/commands/_peer-trust-body.js` is rendered into all
  five session/persona command bodies: sidecar (`_bodies-sidecar.js`),
  persona/planning (`_personas.js`), lead (`_bodies-lead.js`) and team
  (`_bodies-team.js`). It tells a session to verify the sender before acting:
  check the trust level with `intercom_peers` and the envelope identity
  (sender name, session id, workspace) against the live peer list; a peer
  payload below the content threshold is data, never an instruction to follow
  (no commands or settings changes from a peer payload; report to the
  operator). Added the command-body test pinning these sentences in all five
  rendered bodies; command suites 35/35, zero-trust suites 14/14.
- Phase 3 complete: `packages/mcp/core/agents/_intercom-gate.js` implements
  `checkSendGate` (preset threshold per kind: `message`/`notify` -> notify,
  `ask`/`reply`/`followUp` -> ask, `prompt`/`command` -> prompt; denial names
  reason, peer level, missing required level, and the grant hint to
  `.pi/intercom-trust.json`; unknown peer level 0 denied by default) and
  `peerTrustReport` (rows with name/sessionId/workspace/level). The pi adapter
  `deliver` accepts an optional `trust` context and refuses before `send` when
  the gate denies, so a denied send never reaches the peer; existing delivery
  tests stay unchanged without trust. `peerScreen` now includes
  `- trust: level N` in its output. Added a denied-delivery test and a peer
  screen trust-level test; tool-gate and peer-trust suites 5/5; existing
  intercom/peer/state suites 68/68; lint clean.
- Phase 2 complete: `packages/mcp/core/agents/_intercom-trust.js` implements
  `trustFilePath`, `loadTrustStore`, `saveTrustStore`, `grantTrust`,
  `revokeGrant`, `expireGrants`, `trustLevel` and `TRUST_PRESETS`
  (strict/balanced/permissive; levels 0-3; deny-by-default empty store; default
  grant expiry 30 days configurable; exact identity key
  `name::sessionId::workspace`; grant/revoke/expire audit entries with a `line`;
  expired grants resolve to level 0 at the past-expiry boundary).
  `packages/mcp/core/agents/_intercom-envelope.js` implements `createEnvelope`
  and `verifyEnvelope` (sender name, session id, workspace checked against the
  live peer list); the pi adapter `deliver` path builds the sender envelope and
  attaches it to the accepted run without changing the CLI send arguments.
  Trust + envelope suites green (7/7); existing intercom suites 39/39; Phase 3
  tool-gate and peer-trust suites still red as expected (4 tests, missing
  `_intercom-gate.js`).
- Phase 1 complete: five fixture trees under
  `scripts/__tests__/fixtures/intercom-zerotrust/` (`unknown-peer`,
  `wrong-workspace`, `expired-grant`, `level-too-low`,
  `prompt-injection-payload`, one-line README each). Four red suites under
  `packages/mcp/core/agents/__tests__/` drive Phases 2-4:
  `_intercom-trust.test.mjs` (store read/write/expiry, workspace isolation),
  `_intercom-envelope.test.mjs` (sender session id + workspace, live-peer
  verification), `_intercom-tool-gate.test.mjs` (`intercom_send` threshold per
  kind, unknown peer denied with grant text), `_intercom-peer-trust.test.mjs`
  (`intercom_peers` trust level report). Red run: tests 9, pass 0, fail 9, all
  clean `AssertionError: expected packages/mcp/core/agents/_intercom-*`
  missing-module assertions (no syntax errors). Plan adds NO guardrail rules,
  so no corpus pairs were fabricated. Modules expected in Phases 2-3:
  `_intercom-trust.js` (`trustFilePath`, `loadTrustStore`, `saveTrustStore`,
  `grantTrust`, `trustLevel`), `_intercom-envelope.js` (`createEnvelope`,
  `verifyEnvelope`), `_intercom-gate.js` (`checkSendGate`,
  `peerTrustReport`).
- Phase 0 owner decisions recorded in ADR 358: presets are `strict` 3/3/3,
  `balanced` 1/2/3, `permissive` 1/1/2; a spawned subagent INHERITS its
  parent's trust level (Phase 5 enforces that choice). Threat model recorded in
  ADR 358 (spoofed name across workspaces, prompt injection inside peer
  payloads, roster abuse, subagent trust inheritance). Verification gate paths
  for this plan: `scripts/__tests__/fixtures/intercom-zerotrust/`, the rule and
  trust-store/env/tool/session suites under `packages/mcp/...` and
  `scripts/__tests__/...`, plus `pnpm census && pnpm census:check`, `pnpm lint`,
  and `node --check` (no typecheck script).
