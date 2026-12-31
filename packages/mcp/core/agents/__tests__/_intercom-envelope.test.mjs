/** Red suite for the intercom envelope identity check (Phase 2). */
import { strict as assert } from "node:assert";
import test from "node:test";

async function loadEnvelope() {
  try {
    return await import("../_intercom-envelope.js");
  } catch {
    return null;
  }
}
const envelope = await loadEnvelope();

test("an envelope carries sender session id and workspace", () => {
  assert.ok(envelope, "expected packages/mcp/core/agents/_intercom-envelope.js (Phase 2)");
  const built = envelope.createEnvelope({ from: { name: "Engineer", sessionId: "s-1", workspace: "/ws/a" }, to: "Sidecar", kind: "ask", text: "hi" });
  assert.equal(built.sender.sessionId, "s-1");
  assert.equal(built.sender.workspace, "/ws/a");
});

test("the receiver verifies sender identity against the live peer list", () => {
  assert.ok(envelope, "expected packages/mcp/core/agents/_intercom-envelope.js (Phase 2)");
  const built = envelope.createEnvelope({ from: { name: "Engineer", sessionId: "s-1", workspace: "/ws/a" }, to: "Sidecar", kind: "ask", text: "hi" });
  const peers = [{ name: "Engineer", sessionId: "s-1", workspace: "/ws/a" }];
  assert.equal(envelope.verifyEnvelope(built, { livePeers: peers }).ok, true);
  assert.equal(envelope.verifyEnvelope(built, { livePeers: [{ name: "Engineer", sessionId: "s-1", workspace: "/ws/b" }] }).ok, false);
  assert.equal(envelope.verifyEnvelope(built, { livePeers: [] }).ok, false);
});

test("pi delivery carries the sender envelope without changing the CLI send", async () => {
  const { createPiAdapter } = await import("../peers/_pi.js");
  let sent;
  const adapter = createPiAdapter({
    home: "/tmp/none",
    workspace: "/ws/a",
    send: (call) => {
      sent = call;
      return { accepted: true, envelopeId: "itm_1", queued: false, reason: null };
    },
  });
  const delivered = adapter.deliver({ name: "video engine", sessionId: "s-1" }, { text: "hi", id: "itm_1", kind: "message" });
  assert.equal(delivered.envelope.sender.sessionId, "s-1");
  assert.equal(delivered.envelope.sender.workspace, "/ws/a");
  assert.deepEqual(sent, { to: "video engine", text: "hi", id: "itm_1", kind: "message" });
});
