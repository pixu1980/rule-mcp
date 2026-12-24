/**
@module core/agents/transcripts/sessions

Session map for export: list, sort oldest->newest, mark current. No deletes.

@see docs/plans/_export.md Step 0 (EX-02)
*/

import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";

import { claudeSlugsFor, readJsonl, slugsFor } from "./_fs.js";
import { sessionProjectDir } from "./_session-project-dir.js";

export { sessionProjectDir } from "./_session-project-dir.js";
import { AGENT_TRANSCRIPTS } from "./_registry.js";

/**
 * @typedef {{ id: string, path: string, mtime: number, current?: boolean }} SessionRow
 * @typedef {{ sessions: SessionRow[], currentUnknown: boolean, skipped?: boolean, reason?: string }} SessionMap
 */

/**
 * List one agent's sessions for one project, oldest first.
 *
 * @param {{ agent: string, projectDir: string, home?: string }} options
 * @returns {SessionMap}
 */
export function listSessions({ agent, projectDir, home = homedir() }) {
  const entry = AGENT_TRANSCRIPTS.find((item) => item.agent === agent);

  if (!entry) {
    return { sessions: [], currentUnknown: false, skipped: true, reason: `unknown agent: ${agent}` };
  }

  if (!entry.read) {
    return { sessions: [], currentUnknown: false, skipped: true, reason: entry.reason };
  }

  const rows = listForAgent({ agent, projectDir, home });

  return markCurrent(rows);
}

/** The cwd a session file records, or undefined when none names one. */
function recordedCwd(file) {
  for (const row of readJsonl(file)) {
    if (typeof row?.cwd === "string" && row.cwd.trim() !== "") {
      return row.cwd;
    }
  }
}

/**
 * Whether a listed session belongs to this project (WS1-T2).
 *
 * A slug collides (`/tmp/x/app-one` and `/tmp/x/app/one`), so the recorded cwd
 * decides when there is one. A file with no cwd stays only when its directory
 * is one of this project's exact slug directories.
 *
 * @param {string} file
 * @param {string} projectDir
 * @param {string[]} dirs
 * @returns {boolean}
 */
function inProject(file, projectDir, dirs) {
  const cwd = recordedCwd(file);

  return cwd === undefined ? dirs.includes(dirname(file)) : resolve(cwd) === resolve(projectDir);
}

/** @param {{ agent: string, projectDir: string, home: string }} options @returns {SessionRow[]} */
function listForAgent({ agent, projectDir, home }) {
  if (agent === "pi") {
    const dir = join(home, ".pi", "agent", "sessions", slugsFor(projectDir).pi);

    return jsonlSessions(dir).filter((row) => inProject(row.path, projectDir, [dir]));
  }

  if (agent === "claude") {
    const seen = new Set();
    const dirs = claudeSlugsFor(projectDir).map((slug) => join(home, ".claude", "projects", slug));

    return dirs
      .flatMap((dir) => jsonlSessions(dir))
      .filter((row) => !seen.has(row.path) && seen.add(row.path) && inProject(row.path, projectDir, dirs))
      .sort((a, b) => a.mtime - b.mtime);
  }

  if (agent === "codex") {
    return codexSessions({ projectDir, home });
  }

  if (agent === "opencode") {
    return opencodeSessions({ projectDir, home });
  }

  return [];
}

import { codexSessions, jsonlSessions, markCurrent, opencodeSessions } from "./_session-lists.js";
