/** Red suite for the intercom_send threshold gate (Phase 3). */
import { strict as assert } from "node:assert";
import test from "node:test";

async function loadGate() {
  try {
    return await import("../_intercom-gate.js");
  } catch {
    return null;
  }
}
const gate = await loadGate();
const workspace = "/ws/test";
const peer = { name: "Engineer", sessionId: "s-1", workspace };

function storeAt(level) {
  return {
    preset: "balanced",
    expiryDays: 30,
    peers: {},
    grants: { "Engineer::s-1::/ws/test": { level, expiresAt: Date.now() + 86_400_000 } },
  };
}

test("a level 1 peer can notify but cannot ask under balanced", () => {
  assert.ok(gate, "expected packages/mcp/core/agents/_intercom-gate.js (Phase 3)");
  const allowed = gate.checkSendGate({ store: storeAt(1), sender: peer, recipient: "Sidecar", kind: "notify" });
  assert.equal(allowed.allowed, true);
  const denied = gate.checkSendGate({ store: storeAt(1), sender: peer, recipient: "Sidecar", kind: "ask" });
  assert.equal(denied.allowed, false);
  assert.match(String(denied.reason), /2/u);
});

test("a level 2 peer cannot send a prompt under balanced", () => {
  assert.ok(gate, "expected packages/mcp/core/agents/_intercom-gate.js (Phase 3)");
  const denied = gate.checkSendGate({ store: storeAt(2), sender: peer, recipient: "Sidecar", kind: "prompt" });
  assert.equal(denied.allowed, false);
  assert.match(String(denied.reason), /3/u);
});

test("an unknown peer is denied by default with grant instructions", () => {
  assert.ok(gate, "expected packages/mcp/core/agents/_intercom-gate.js (Phase 3)");
  const denied = gate.checkSendGate({ store: { preset: "balanced", expiryDays: 30, peers: {}, grants: {} }, sender: peer, recipient: "Sidecar", kind: "notify" });
  assert.equal(denied.allowed, false);
  assert.match(String(denied.reason), /grant/u);
});

test("a denied send never reaches the peer through the pi delivery path", async () => {
  const { createPiAdapter } = await import("../peers/_pi.js");
  assert.ok(gate, "expected packages/mcp/core/agents/_intercom-gate.js (Phase 3)");
  let sends = 0;
  const adapter = createPiAdapter({
    home: "/tmp/none",
    workspace,
    trust: { store: storeAt(1), sender: peer, now: () => 1 },
    send: () => {
      sends += 1;
      return { accepted: true, envelopeId: "itm_1", queued: false, reason: null };
    },
  });
  const delivered = adapter.deliver({ name: "Sidecar", sessionId: "s-2" }, { text: "hi", kind: "ask" });
  assert.equal(delivered.executor, "unsupported");
  assert.match(String(delivered.reason), /2/u);
  assert.equal(sends, 0);
});
