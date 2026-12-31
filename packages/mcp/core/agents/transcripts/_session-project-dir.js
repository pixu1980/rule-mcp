/**
 * @module core/agents/transcripts/session-project-dir
 *
 * The project a native session belongs to, read from its own record on disk.
 */

import { basename, join } from "node:path";
import { homedir } from "node:os";

import { filesUnder, readJson, readJsonl } from "./_fs.js";

/**
 * The project a native session belongs to, read from its own record, or undefined.
 *
 * Codex rollouts carry `session_meta.payload.cwd`; OpenCode session files carry
 * `directory`, the same value its API answers as `location.directory`. Both are
 * read from disk so the joiner's check stays synchronous.
 *
 * @param {{ agent: string, sessionId?: string, home?: string }} options
 * @returns {string|undefined}
 */
export function sessionProjectDir({ agent, sessionId, home = homedir() }) {
  const id = typeof sessionId === "string" ? sessionId.trim() : "";

  if (id === "") {
    return;
  }

  if (agent === "codex") {
    for (const file of filesUnder(join(home, ".codex", "sessions"), 3)) {
      if (!file.endsWith(".jsonl")) {
        continue;
      }

      const meta = readJsonl(file).find((row) => row.type === "session_meta")?.payload;

      if (meta?.id === id && typeof meta.cwd === "string") {
        return meta.cwd;
      }
    }

    return;
  }

  if (agent === "opencode") {
    for (const file of filesUnder(join(home, ".local", "share", "opencode", "storage", "session"), 2)) {
      if (basename(file) !== `${id}.json`) {
        continue;
      }

      const row = readJson(file);

      if (typeof row?.directory === "string" && row.directory !== "") {
        return row.directory;
      }
    }
  }
}
