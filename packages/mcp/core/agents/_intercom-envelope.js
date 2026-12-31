/** @module core/agents/intercom-envelope - verified sender identity on every delivery. */

import { randomUUID } from "node:crypto";

function senderOf(from) {
  if (!from || typeof from !== "object" || !from.name || !from.sessionId || !from.workspace) {
    throw new TypeError("an intercom envelope needs sender name, session id and workspace");
  }

  return { name: String(from.name), sessionId: String(from.sessionId), workspace: String(from.workspace) };
}

/** Build an envelope carrying the sender identity with the payload. */
export function createEnvelope({ from, to, kind = "message", text = "", id = randomUUID() }) {
  const sender = senderOf(from);

  return { id: String(id), to: String(to ?? ""), kind: String(kind), text: String(text), sender, createdAt: Date.now() };
}

function peerWorkspace(peer) {
  return peer?.workspace ?? peer?.projectDir ?? peer?.cwd ?? "";
}

/** Verify sender identity against the live peer list before delivery. */
export function verifyEnvelope(envelope, { livePeers = [] } = {}) {
  const sender = envelope?.sender;

  if (!sender || !sender.name || !sender.sessionId || !sender.workspace) {
    return { ok: false, reason: "the envelope has no verified sender identity (name, session id and workspace)" };
  }

  const match = livePeers.find(
    (peer) =>
      String(peer?.name ?? "") === String(sender.name) && String(peer?.sessionId ?? "") === String(sender.sessionId) && String(peerWorkspace(peer)) === String(sender.workspace),
  );

  if (!match) {
    return { ok: false, reason: `sender ${sender.name} (${sender.sessionId}) in ${sender.workspace} is not in the live peer list` };
  }

  return { ok: true, peer: match };
}
