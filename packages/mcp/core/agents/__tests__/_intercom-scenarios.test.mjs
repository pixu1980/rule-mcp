/** Integration scenarios for intercom zero trust: unknown peer, expired grant, allowed ask, denied prompt. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { createEnvelope, verifyEnvelope } from "../_intercom-envelope.js";
import { checkSendGate, peerTrustReport } from "../_intercom-gate.js";
import { grantTrust, trustLevel } from "../_intercom-trust.js";

const workspace = "/ws/scenario";
const sender = { name: "Engineer", sessionId: "s-1", workspace };
const emptyStore = { preset: "balanced", expiryDays: 30, peers: {}, grants: {} };

function granted(level, now = Date.now()) {
  return grantTrust(emptyStore, { ...sender, level, days: 30, now });
}

test("scenario unknown peer: envelope and send gate deny by default with a grant hint", () => {
  const envelope = createEnvelope({ from: sender, to: "Sidecar", kind: "ask", text: "review this" });
  const verified = verifyEnvelope(envelope, { livePeers: [{ name: "Other", sessionId: "s-9", workspace }] });
  assert.equal(verified.ok, false);
  const verdict = checkSendGate({ store: emptyStore, sender, recipient: "Sidecar", kind: "ask", now: Date.now() });
  assert.equal(verdict.allowed, false);
  assert.match(String(verdict.reason), /missing level 2/u);
  assert.match(String(verdict.reason), /grant/u);
});

test("scenario expired grant: a grant past its expiry resolves to level 0 and is denied", () => {
  const start = Date.now();
  const store = grantTrust(emptyStore, { ...sender, level: 2, days: 1, now: start });
  const later = start + 2 * 86_400_000;
  assert.equal(trustLevel(store, sender, { now: later }), 0);
  const verdict = checkSendGate({ store, sender, recipient: "Sidecar", kind: "ask", now: later });
  assert.equal(verdict.allowed, false);
  assert.match(String(verdict.reason), /missing level 2/u);
});

test("scenario allowed ask: a level 2 peer passes envelope identity and the ask threshold", () => {
  const start = Date.now();
  const store = granted(2, start);
  const envelope = createEnvelope({ from: sender, to: "Sidecar", kind: "ask", text: "review this" });
  const verified = verifyEnvelope(envelope, { livePeers: [sender] });
  assert.equal(verified.ok, true);
  const verdict = checkSendGate({ store, sender, recipient: "Sidecar", kind: "ask", now: start + 1 });
  assert.equal(verdict.allowed, true);
  assert.equal(verdict.level, 2);
  assert.equal(verdict.required, 2);
  assert.deepEqual(
    peerTrustReport({ store, peers: [sender], now: start + 1 }).map((row) => row.level),
    [2],
  );
});

test("scenario denied prompt: a level 2 peer is below the balanced prompt threshold and denied", () => {
  const start = Date.now();
  const store = granted(2, start);
  const verdict = checkSendGate({ store, sender, recipient: "Sidecar", kind: "prompt", now: start + 1 });
  assert.equal(verdict.allowed, false);
  assert.match(String(verdict.reason), /requires level 3/u);
  assert.match(String(verdict.reason), /missing level 3/u);
});
