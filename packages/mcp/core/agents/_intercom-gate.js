/** @module core/agents/intercom-gate - threshold gate and peer trust report. */

import { TRUST_PRESETS, normalizeTrustStore, trustFilePath, trustLevel } from "./_intercom-trust.js";

const BUCKETS = {
  notify: "notify",
  message: "notify",
  plain: "notify",
  ask: "ask",
  reply: "ask",
  followup: "ask",
  question: "ask",
  prompt: "prompt",
  command: "prompt",
  command_prompt: "prompt",
};

/** The threshold bucket a message kind belongs to. */
export function messageBucket(kind) {
  return (
    BUCKETS[
      String(kind ?? "message")
        .trim()
        .toLowerCase()
    ] ?? null
  );
}

/** Check whether a sender at its trust level may send this kind to the receiver. */
export function checkSendGate({ store, sender, recipient, kind = "message", now = Date.now() } = {}) {
  const base = normalizeTrustStore(store);
  const bucket = messageBucket(kind);
  if (bucket === null) {
    return { allowed: false, level: 0, required: null, reason: `unknown message kind ${kind}; use notify, ask or prompt` };
  }
  const preset = base.preset;
  const required = TRUST_PRESETS[preset]?.[bucket] ?? TRUST_PRESETS.balanced[bucket];
  const level = trustLevel(base, sender ?? {}, { now });
  if (level >= required) {
    return { allowed: true, level, required, reason: null };
  }
  const target = recipient ? ` to ${recipient}` : "";
  const hint = `grant ${sender?.name ?? "the peer"} (${sender?.sessionId ?? "unknown session"}) level ${required} in ${trustFilePath(sender?.workspace ?? "")} (missing level ${required}; peer has level ${level}).`;
  return {
    allowed: false,
    level,
    required,
    reason: `denied ${kind}${target}: sender ${sender?.name ?? "unknown"} at level ${level} requires level ${required}. ${hint}`,
  };
}

/** Report each live peer's trust level for the intercom_peers output. */
export function peerTrustReport({ store, peers = [], now = Date.now() } = {}) {
  const base = normalizeTrustStore(store);
  return peers.map((peer) => ({
    name: peer.name,
    sessionId: peer.sessionId,
    workspace: peer.workspace ?? peer.projectDir ?? peer.cwd ?? "",
    level: trustLevel(base, { name: peer.name, sessionId: peer.sessionId, workspace: peer.workspace ?? peer.projectDir ?? peer.cwd ?? "" }, { now }),
  }));
}
