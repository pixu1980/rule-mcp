/** Branch coverage for the intercom trust, envelope, gate and inheritance helpers. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { createEnvelope, verifyEnvelope } from "../_intercom-envelope.js";
import { checkRosterGate, checkSendGate, messageBucket, peerTrustReport } from "../_intercom-gate.js";
import { inheritTrust, transferInheritedGrant, trustLevelForSession } from "../_intercom-subagent-trust.js";
import { expireGrants, grantTrust, loadTrustStore, normalizeTrustStore, revokeGrant, trustFilePath, trustLevel } from "../_intercom-trust.js";

const workspace = "/ws/branches";
const sender = { name: "Engineer", sessionId: "s-1", workspace };
const empty = { preset: "balanced", expiryDays: 30, peers: {}, grants: {} };

test("envelope rejects missing sender fields and accepts workspace fallback fields", () => {
  for (const from of [undefined, {}, { name: "A", sessionId: "s" }, { name: "A", workspace: "/w" }, { sessionId: "s", workspace: "/w" }]) {
    assert.throws(() => createEnvelope({ from, to: "x" }), /sender name/u);
  }
  const envelope = createEnvelope({ from: sender, to: "Sidecar" });
  assert.equal(createEnvelope({ from: sender }).to, "");
  assert.equal(envelope.kind, "message");
  assert.equal(verifyEnvelope({ sender: null }, { livePeers: [] }).ok, false);
  assert.equal(verifyEnvelope({ sender: { name: "A", sessionId: "s" } }, { livePeers: [] }).ok, false);
  assert.equal(verifyEnvelope(envelope).ok, false);
  assert.equal(verifyEnvelope(envelope, { livePeers: [null, { name: "Engineer", sessionId: "s-1", projectDir: workspace }] }).ok, true);
  assert.equal(verifyEnvelope(envelope, { livePeers: [{ name: "Engineer", sessionId: "s-1", cwd: workspace }] }).ok, true);
  assert.equal(verifyEnvelope(envelope, { livePeers: [{ name: "Engineer", sessionId: "s-1", workspace: null, projectDir: null, cwd: null }] }).ok, false);
  assert.equal(verifyEnvelope(envelope, { livePeers: [undefined, { sessionId: "s-1", workspace }] }).ok, false);
});

test("trust store covers defaults, invalid fields, audit fallbacks and peer overrides", () => {
  assert.match(trustFilePath(), /intercom-trust\.json$/u);
  const fallback = normalizeTrustStore();
  assert.equal(fallback.preset, "balanced");
  assert.equal(fallback.expiryDays, 30);
  const custom = normalizeTrustStore({ preset: "unknown", expiryDays: 0, audit: ["kept"] });
  assert.equal(custom.preset, "balanced");
  assert.equal(custom.expiryDays, 30);
  assert.deepEqual(custom.audit, ["kept"]);
  const granted = grantTrust({ preset: "balanced", expiryDays: 30, peers: {}, grants: {} }, { ...sender, level: 2, days: 0, now: 0 });
  const revoked = revokeGrant({ ...granted, audit: undefined }, sender, { now: 1 });
  assert.equal(revoked.audit.at(-1).action, "revoke");
  assert.equal(revokeGrant(empty, sender, { now: 1 }).audit.at(-1).action, "revoke");
  const active = grantTrust(empty, { ...sender, level: 1, days: 1, now: 0 });
  const expired = grantTrust(empty, { ...sender, sessionId: "s-old", level: 1, days: 1, now: 0 });
  expired.grants[Object.keys(expired.grants)[0]].expiresAt = -1;
  const flat = grantTrust(empty, { ...sender, sessionId: "s-flat", level: 1, days: 1, now: 0 });
  delete Object.values(flat.grants)[0].level;
  Object.values(flat.grants)[0].expiresAt = -1;
  const expiring = expireGrants({ ...active, grants: { ...active.grants, ...expired.grants, ...flat.grants }, audit: undefined }, { now: 1 });
  assert.equal(Object.keys(expiring.grants).length, 1);
  assert.equal(expiring.audit.at(-1).action, "expire");
  const key = Object.keys(active.grants)[0];
  const override = { ...empty, peers: { [key]: { level: 3 } } };
  assert.equal(trustLevel(override, sender, { now: 0 }), 3);
  const pastOverride = { ...empty, peers: { [key]: { level: 3, expiresAt: 0 } } };
  assert.equal(trustLevel(pastOverride, sender, { now: 1 }), 0);
  const futureOverride = { ...empty, peers: { [key]: { level: 2, expiresAt: 10 } } };
  assert.equal(trustLevel(futureOverride, sender, { now: 1 }), 2);
  assert.equal(trustLevel(empty, sender, { now: 1 }), 0);
  const loaded = loadTrustStore("/nonexistent-workspace-dir");
  assert.equal(loaded.preset, "balanced");
});

test("session lookup and inheritance cover missing or expired entries and defaults", () => {
  const undefinedExpiry = { ...empty, grants: { a: { name: "A", sessionId: "s-1", workspace, level: 2 } }, peers: { b: { sessionId: "s-1", workspace, level: 0, expiresAt: 1 } } };
  assert.equal(trustLevelForSession(undefinedExpiry, sender, { now: 5 }), 2);
  assert.equal(trustLevelForSession(empty, sender, { now: 5 }), 0);
  const noLevel = { ...empty, grants: { a: { sessionId: "s-1", workspace } } };
  assert.equal(trustLevelForSession(noLevel, sender, { now: 5 }), 0);
  assert.deepEqual(inheritTrust(empty, { parent: {}, child: {}, now: 0 }), normalizeTrustStore(empty));
  assert.deepEqual(inheritTrust(empty, { parent: null, child: { name: "c", sessionId: "c-0", workspace }, now: 0 }), normalizeTrustStore(empty));
  const parentStore = grantTrust(empty, { ...sender, level: 2, days: 30, now: 0 });
  const child = { name: "Child", sessionId: "c-1", workspace };
  const inherited = inheritTrust(parentStore, { parent: sender, child, days: 5, now: 1 });
  assert.equal(trustLevel(inherited, child, { now: 2 }), 2);
  const bySession = inheritTrust(parentStore, { parent: { sessionId: sender.sessionId, workspace }, child: { ...child, sessionId: "c-session" }, now: 1 });
  assert.equal(trustLevel(bySession, { ...child, sessionId: "c-session" }, { now: 2 }), 2);
  const noDays = inheritTrust(parentStore, { parent: sender, child: { ...child, sessionId: "c-2" }, now: 1 });
  assert.equal(trustLevel(noDays, { ...child, sessionId: "c-2" }, { now: 2 }), 2);
  const noAudit = { ...parentStore, audit: undefined };
  const inheritedNoAudit = inheritTrust(noAudit, { parent: sender, child: { ...child, sessionId: "c-3" }, now: 1 });
  assert.equal(inheritedNoAudit.audit.length, 1);
  assert.deepEqual(transferInheritedGrant(empty, { teamId: "t", member: "c", sessionId: "s", workspace }), { store: normalizeTrustStore(empty), level: 0, transferred: false });
  assert.equal(transferInheritedGrant(empty, {}).transferred, false);
  const pending = inheritTrust(parentStore, { parent: sender, child: { name: "c", sessionId: "pending:t:c", workspace }, now: 1 });
  assert.equal(transferInheritedGrant(pending, { teamId: "other", member: "c", sessionId: "s", workspace }).transferred, false);
  const stale = {
    ...pending,
    grants: Object.fromEntries(Object.entries(pending.grants).map(([key, grant]) => [key, { ...grant, expiresAt: 0 }])),
  };
  assert.equal(transferInheritedGrant(stale, { teamId: "t", member: "c", sessionId: "s", workspace, now: 1 }).transferred, false);
  const moved = transferInheritedGrant({ ...pending, audit: undefined }, { teamId: "t", member: "c", sessionId: "s", workspace, now: 1 });
  assert.equal(moved.transferred, true);
  assert.equal(moved.level, 2);
});

test("send, roster and peer report gates cover unknown kinds and missing fields", () => {
  assert.equal(messageBucket(), "notify");
  assert.equal(messageBucket("shout"), null);
  assert.equal(checkSendGate({ store: empty, sender, kind: "shout" }).allowed, false);
  const noSender = checkSendGate({ store: empty, kind: "message" });
  assert.equal(noSender.allowed, false);
  assert.match(noSender.reason, /the peer/u);
  const noRecipient = checkSendGate({ store: empty, sender, kind: "ask" });
  assert.match(noRecipient.reason, /missing level 2/u);
  assert.equal(checkSendGate({ store: { ...empty, preset: "permissive" }, sender, kind: "prompt", now: 0 }).allowed, false);
  const rows = peerTrustReport({
    store: empty,
    peers: [
      { name: "A", sessionId: "s1", projectDir: workspace },
      { name: "B", sessionId: "s2", cwd: workspace },
      { name: "C", sessionId: "s3" },
    ],
  });
  assert.equal(rows.length, 3);
  assert.deepEqual(peerTrustReport({ store: empty }).length, 0);
  const rosterMissing = checkRosterGate({ store: empty });
  assert.match(rosterMissing.reason, /the peer/u);
  assert.equal(rosterMissing.required, 3);
  assert.equal(checkRosterGate({ store: { ...empty, preset: "permissive" }, sessionId: "s" }).required, 2);
});
