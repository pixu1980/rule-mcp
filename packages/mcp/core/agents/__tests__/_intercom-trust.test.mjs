/** Red suite for the intercom trust store (Phase 2). */
import { strict as assert } from "node:assert";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

async function loadTrust() {
  try {
    return await import("../_intercom-trust.js");
  } catch {
    return null;
  }
}
const trust = await loadTrust();

test("trust store writes and reads .pi/intercom-trust.json in the workspace", () => {
  assert.ok(trust, "expected packages/mcp/core/agents/_intercom-trust.js (Phase 2)");
  const workspace = mkdtempSync(join(tmpdir(), "zt-store-"));
  const store = { preset: "balanced", expiryDays: 30, peers: {}, grants: {} };
  trust.saveTrustStore(workspace, store);
  assert.match(trust.trustFilePath(workspace), /\.pi[\\/]intercom-trust\.json$/u);
  assert.deepEqual(trust.loadTrustStore(workspace), store);
});

test("an expired grant resolves to level 0", () => {
  assert.ok(trust, "expected packages/mcp/core/agents/_intercom-trust.js (Phase 2)");
  const workspace = mkdtempSync(join(tmpdir(), "zt-expiry-"));
  const store = { preset: "balanced", expiryDays: 30, peers: { Engineer: { level: 3 } }, grants: {} };
  const granted = trust.grantTrust(store, { name: "Engineer", sessionId: "s-1", workspace, level: 2, days: 1, now: 0 });
  assert.equal(trust.trustLevel(granted, { name: "Engineer", sessionId: "s-1", workspace }, { now: 86_400_000 }), 2);
  assert.equal(trust.trustLevel(granted, { name: "Engineer", sessionId: "s-1", workspace }, { now: 2 * 86_400_000 }), 0);
});

test("a grant in another workspace does not lift the same peer name here", () => {
  assert.ok(trust, "expected packages/mcp/core/agents/_intercom-trust.js (Phase 2)");
  const store = { preset: "balanced", expiryDays: 30, peers: {}, grants: {} };
  const granted = trust.grantTrust(store, { name: "Engineer", sessionId: "s-1", workspace: "/ws/a", level: 3, days: 7, now: 0 });
  assert.equal(trust.trustLevel(granted, { name: "Engineer", sessionId: "s-1", workspace: "/ws/b" }, { now: 1 }), 0);
});

test("grant, revoke and expire each write an audit line", () => {
  assert.ok(trust, "expected packages/mcp/core/agents/_intercom-trust.js (Phase 2)");
  const workspace = "/ws/audit";
  const peer = { name: "Engineer", sessionId: "s-1", workspace };
  const granted = trust.grantTrust({ preset: "balanced", expiryDays: 30, peers: {}, grants: {} }, { ...peer, level: 2, days: 1, now: 1000 });
  assert.equal(granted.audit.at(-1).action, "grant");
  const revoked = trust.revokeGrant(granted, peer, { now: 2000 });
  assert.equal(trust.trustLevel(revoked, peer, { now: 2001 }), 0);
  assert.equal(revoked.audit.at(-1).action, "revoke");
  const expired = trust.expireGrants(granted, { now: 1000 + 2 * 86_400_000 });
  assert.equal(expired.audit.at(-1).action, "expire");
  assert.deepEqual(Object.keys(expired.grants), []);
});

test("the default grant expiry is 30 days and configurability is honoured", () => {
  assert.ok(trust, "expected packages/mcp/core/agents/_intercom-trust.js (Phase 2)");
  const peer = { name: "Engineer", sessionId: "s-1", workspace: "/ws/expiry" };
  const store = { preset: "balanced", expiryDays: 30, peers: {}, grants: {} };
  const granted = trust.grantTrust(store, { ...peer, level: 1, now: 0 });
  assert.equal(trust.trustLevel(granted, peer, { now: 30 * 86_400_000 - 1 }), 1);
  assert.equal(trust.trustLevel(granted, peer, { now: 30 * 86_400_000 + 1 }), 0);
  const custom = trust.grantTrust({ ...store, expiryDays: 7 }, { ...peer, level: 1, now: 0 });
  assert.equal(trust.trustLevel(custom, peer, { now: 7 * 86_400_000 + 1 }), 0);
});
