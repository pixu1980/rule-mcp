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
