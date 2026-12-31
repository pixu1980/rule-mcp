/** Red suite for the intercom_peers trust level report (Phase 3). */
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

test("the peer report names each peer's trust level", () => {
  assert.ok(gate, "expected packages/mcp/core/agents/_intercom-gate.js (Phase 3)");
  const store = { preset: "strict", expiryDays: 30, peers: {}, grants: { "Engineer::s-1::/ws/a": { level: 2, expiresAt: Date.now() + 86_400_000 } } };
  const rows = gate.peerTrustReport({
    store,
    peers: [
      { name: "Engineer", sessionId: "s-1", workspace: "/ws/a" },
      { name: "Other", sessionId: "s-2", workspace: "/ws/a" },
    ],
  });
  assert.deepEqual(
    rows.map((row) => [row.name, row.level]),
    [
      ["Engineer", 2],
      ["Other", 0],
    ],
  );
});

test("the peer screen includes each reported trust level", async () => {
  assert.ok(gate, "expected packages/mcp/core/agents/_intercom-gate.js (Phase 3)");
  const { peerScreen } = await import("../_peer-message.js");
  const adapter = {
    host: "claude",
    discover: async () => ({ status: "found", session: { sessionId: "s-1", name: "Engineer", file: "/tmp/f", lastTurn: { prompt: "p", answer: "a" } } }),
    observe: async () => ({ state: "idle", proof: "hook" }),
    deliver: () => ({}),
    capabilities: () => ({ deliver: { executor: "model" } }),
    wake: () => ({ instruction: "wake" }),
  };
  const screen = await peerScreen("Engineer", { host: "claude", registry: { get: () => adapter }, projectDir: "/ws/no-grant" });
  assert.match(screen, /- trust: level 0/u);
});
