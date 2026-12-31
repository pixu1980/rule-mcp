/** @module core/agents/intercom-subagent-trust - session lookups and subagent inheritance. */

import { normalizeTrustStore, peerKey, trustLevel } from "./_intercom-trust.js";

const DAY_MS = 86_400_000;

function entryLevel(entry, now) {
  return entry && (entry.expiresAt === undefined || entry.expiresAt >= now) ? (entry.level ?? 0) : 0;
}

/** Resolve the active level of a session in one workspace, across its grant entries. */
export function trustLevelForSession(store, { sessionId, workspace }, { now = Date.now() } = {}) {
  const base = normalizeTrustStore(store);
  const entries = [...Object.values(base.grants ?? {}), ...Object.values(base.peers ?? {})];
  const levels = entries.filter((entry) => entry && entry.sessionId === sessionId && entry.workspace === workspace).map((entry) => entryLevel(entry, now));

  return levels.length === 0 ? 0 : Math.max(...levels);
}

/** Create or replace the child's trust grant from the parent's level in the same workspace. */
export function inheritTrust(store, { parent, child, now = Date.now(), days } = {}) {
  const base = normalizeTrustStore(store);
  const parentLevel = trustLevel(base, parent ?? {}, { now }) || trustLevelForSession(base, parent ?? {}, { now });

  if (parentLevel <= 0) {
    return base;
  }

  const key = peerKey(child);
  const ttlDays = Number.isFinite(days) && days > 0 ? days : base.expiryDays;
  const expiresAt = now + ttlDays * DAY_MS;
  const grant = { name: child.name, sessionId: child.sessionId, workspace: child.workspace, scope: "subagent", level: parentLevel, grantedAt: now, expiresAt };
  const line = `inherit ${key} level ${parentLevel} at ${now}`;

  return {
    ...base,
    grants: { ...base.grants, [key]: grant },
    audit: [...(base.audit ?? []), { action: "inherit", peer: key, level: parentLevel, at: now, expiresAt, line }],
  };
}

/** Move a pending spawned-child grant to the child's real session when it joins. */
export function transferInheritedGrant(store, { teamId, member, sessionId, workspace, now = Date.now() } = {}) {
  const base = normalizeTrustStore(store);
  const direct = trustLevelForSession(base, { sessionId, workspace }, { now });

  if (!member || !sessionId) {
    return { store: base, level: direct, transferred: false };
  }

  const pendingId = `pending:${teamId}:${member}`;
  const found = Object.entries(base.grants).find(([, grant]) => grant.sessionId === pendingId && grant.workspace === workspace && grant.expiresAt >= now);

  if (!found) {
    return { store: base, level: direct, transferred: false };
  }

  const [oldKey, grant] = found;
  const grants = { ...base.grants };

  delete grants[oldKey];
  const moved = { ...grant, sessionId, transferredAt: now };
  const key = peerKey(moved);

  grants[key] = moved;
  const line = `transfer ${oldKey} to ${key} level ${moved.level} at ${now}`;
  const next = {
    ...base,
    grants,
    audit: [...(base.audit ?? []), { action: "inherit-transfer", peer: key, level: moved.level, at: now, line }],
  };

  return { store: next, level: trustLevelForSession(next, { sessionId, workspace }, { now }), transferred: true };
}
