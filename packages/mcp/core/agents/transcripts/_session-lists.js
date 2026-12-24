/**
 * @module core/agents/transcripts/session-lists
 *
 * Per-agent session listing: pi, Claude, Codex and OpenCode directories, and
 * which row is the current one.
 */

import { basename, dirname, join } from "node:path";

import { filesUnder, mtime, readJson, readJsonl } from "./_fs.js";

/** One JSONL file = one session. */
export function jsonlSessions(dir) {
  return filesUnder(dir, 0)
    .filter((file) => file.endsWith(".jsonl"))
    .map((file) => ({ id: basename(file, ".jsonl"), path: file, mtime: mtime(file) }))
    .sort((a, b) => a.mtime - b.mtime);
}

/** Codex rollouts under dated dirs, filtered by session_meta.cwd. */
export function codexSessions({ projectDir, home }) {
  return filesUnder(join(home, ".codex", "sessions"), 3)
    .filter((file) => file.endsWith(".jsonl"))
    .filter((file) => readJsonl(file).find((row) => row.type === "session_meta")?.payload?.cwd === projectDir)
    .map((file) => ({ id: basename(file, ".jsonl"), path: file, mtime: mtime(file) }))
    .sort((a, b) => a.mtime - b.mtime);
}

/** opencode: one session directory (or sessionID) per project. */
export function opencodeSessions({ projectDir, home }) {
  const base = join(home, ".local", "share", "opencode", "storage", "message");
  const files = filesUnder(base, 1);
  const bySession = new Map();

  for (const file of files) {
    const row = readJson(file);

    if (!row || (row.path?.root ?? row.path?.cwd) !== projectDir) {
      continue;
    }

    const id = row.sessionID ?? basename(dirname(file));
    const path = row.sessionID ? join(base, row.sessionID) : dirname(file);
    const at = mtime(file);
    const prior = bySession.get(id);

    if (!prior || at > prior.mtime) {
      bySession.set(id, { id, path, mtime: at });
    }
  }

  return [...bySession.values()].sort((a, b) => a.mtime - b.mtime);
}

/** Newest unique mtime is current; a tie refuses to pick. */
export function markCurrent(rows) {
  if (rows.length === 0) {
    return { sessions: [], currentUnknown: false };
  }

  const newest = Math.max(...rows.map((row) => row.mtime));
  const tied = rows.filter((row) => row.mtime === newest);

  if (tied.length > 1) {
    return { sessions: rows.map((row) => ({ ...row, current: false })), currentUnknown: true };
  }

  return {
    sessions: rows.map((row) => ({ ...row, current: row.mtime === newest })),
    currentUnknown: false,
  };
}
