/** @module core/agents/intercom-trust - per-workspace trust store for intercom peers. */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** The workspace trust file path. */
export const TRUST_FILE = join(".pi", "intercom-trust.json");

/** The default grant expiry in days. */
export const DEFAULT_EXPIRY_DAYS = 30;

/** The three presets as thresholds for notify, ask and prompt kinds. */
export const TRUST_PRESETS = {
  strict: { notify: 3, ask: 3, prompt: 3 },
  balanced: { notify: 1, ask: 2, prompt: 3 },
  permissive: { notify: 1, ask: 1, prompt: 2 },
};

const DAY_MS = 86_400_000;

/** The path of the workspace trust store. */
export function trustFilePath(workspace) {
  return join(String(workspace ?? ""), TRUST_FILE);
}

/** The key identifying one verified peer in the store. */
export function peerKey({ name, sessionId, workspace }) {
  return `${name}::${sessionId}::${workspace}`;
}

/** Normalize a store read from disk, preserving only the relevant fields. */
export function normalizeTrustStore(raw = {}) {
  const preset = Object.hasOwn(TRUST_PRESETS, raw.preset) ? raw.preset : "balanced";
  const expiryDays = Number.isFinite(raw.expiryDays) && raw.expiryDays > 0 ? raw.expiryDays : DEFAULT_EXPIRY_DAYS;
  const store = { preset, expiryDays, peers: { ...raw.peers }, grants: { ...raw.grants } };

  if (Array.isArray(raw.audit)) {
    store.audit = [...raw.audit];
  }

  return store;
}

/** Load the workspace trust store, or the deny-by-default empty store. */
export function loadTrustStore(workspace) {
  try {
    return normalizeTrustStore(JSON.parse(readFileSync(trustFilePath(workspace), "utf8")));
  } catch {
    return normalizeTrustStore({});
  }
}

/** Save the workspace trust store and return its normalized value. */
export function saveTrustStore(workspace, store) {
  const normalized = normalizeTrustStore(store);
  const path = trustFilePath(workspace);

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(normalized, null, 2)}\n`);

  return normalized;
}

function auditLine(action, peer, extra = {}) {
  const parts = [action, peer.peer ?? peerKey(peer), `level ${extra.level ?? peer.level ?? 0}`, `at ${extra.at}`];

  return parts.join(" ");
}

function withAudit(store, entry) {
  return [...(store.audit ?? []), entry];
}

/** Grant a peer a level in the workspace store until expiry. */
export function grantTrust(store, { name, sessionId, workspace, level, days, now = Date.now(), scope = "peer" }) {
  const base = normalizeTrustStore(store);
  const key = peerKey({ name, sessionId, workspace });
  const ttlDays = Number.isFinite(days) && days > 0 ? days : base.expiryDays;
  const expiresAt = now + ttlDays * DAY_MS;
  const grant = { name, sessionId, workspace, scope, level, grantedAt: now, expiresAt };
  const line = auditLine("grant", { name, sessionId, workspace }, { level, at: now });

  return {
    ...base,
    grants: { ...base.grants, [key]: grant },
    audit: withAudit(base, { action: "grant", peer: key, level, at: now, expiresAt, line }),
  };
}

/** Revoke a peer's grant and record the audit line. */
export function revokeGrant(store, { name, sessionId, workspace }, { now = Date.now() } = {}) {
  const base = normalizeTrustStore(store);
  const key = peerKey({ name, sessionId, workspace });
  const grants = { ...base.grants };

  delete grants[key];
  const line = auditLine("revoke", { peer: key, level: base.grants[key]?.level ?? 0 }, { at: now });

  return { ...base, grants, audit: withAudit(base, { action: "revoke", peer: key, at: now, line }) };
}

/** Drop expired grants and record one audit line per expiry. */
export function expireGrants(store, { now = Date.now() } = {}) {
  const base = normalizeTrustStore(store);
  const grants = {};
  const entries = [...(base.audit ?? [])];

  for (const [key, grant] of Object.entries(base.grants)) {
    if (grant.expiresAt < now) {
      entries.push({ action: "expire", peer: key, level: grant.level ?? 0, at: now, line: auditLine("expire", { peer: key }, { level: grant.level ?? 0, at: now }) });
    } else {
      grants[key] = grant;
    }
  }

  return { ...base, grants, audit: entries };
}

/** Resolve one peer's active level: exact session identity only, expired grants are 0. */
export function trustLevel(store, { name, sessionId, workspace }, { now = Date.now() } = {}) {
  const normalized = normalizeTrustStore(store);
  const key = peerKey({ name, sessionId, workspace });
  const grant = normalized.grants[key];
  const override = normalized.peers[key];
  const active = [];

  if (grant && grant.expiresAt >= now) {
    active.push(grant.level);
  }

  if (override && (override.expiresAt === undefined || override.expiresAt >= now)) {
    active.push(override.level);
  }

  return active.length === 0 ? 0 : Math.max(...active);
}
