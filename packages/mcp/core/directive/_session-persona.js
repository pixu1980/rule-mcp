/**
 * @module core/directive/session-persona
 *
 * The persona a session runs as, for the whole session.
 *
 * `/rule-persona <role>` sets it and stops. The two directives the harness
 * already injects (SessionStart once, UserPromptSubmit on every turn) carry the
 * role from then on, so the persona survives a compacted context and a long
 * session - which a line typed once in the chat does not.
 *
 * The record is keyed by project, not by session, for the same reason the
 * structural task is (see `cli/guard/_task.js`): the server process that runs
 * the tool never sees the `session_id` the hook process is given, and both of
 * them do see the project. Two chats in one folder therefore share one persona;
 * `/rule-sidecar` states its own role in the body it emits for that reason.
 *
 * @see module:core/directive - where the line lands
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { projectKey } from "rule-mcp-shared";

import { getRuntimePaths } from "../../cli/paths/index.js";

/** The value that means "no persona". */
export const PERSONA_NONE = "none";

/** Where a project's session persona is recorded. */
function personaFile(cwd) {
  return join(getRuntimePaths().stateDir, "persona", `${projectKey(cwd)}.json`);
}

/**
 * The role this project's session runs as, or "" when none was set.
 *
 * @param {string} [cwd]
 * @returns {string}
 */
export function readSessionPersona(cwd) {
  const file = personaFile(cwd);

  if (!existsSync(file)) {
    return "";
  }

  try {
    const record = JSON.parse(readFileSync(file, "utf8"));
    const role = typeof record?.role === "string" ? record.role.trim() : "";

    return role === PERSONA_NONE ? "" : role;
  } catch {
    return "";
  }
}

/**
 * Set the persona, or clear it with {@link PERSONA_NONE}. A record that cannot
 * be written costs a persona, never a crash.
 *
 * @param {string} role
 * @param {string} [cwd]
 * @returns {{ persona: string }}
 */
export function setSessionPersona(role, cwd) {
  const file = personaFile(cwd);
  const value = (role ?? "").trim();

  try {
    if (!value || value === PERSONA_NONE) {
      rmSync(file, { force: true });

      return { persona: "" };
    }

    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, JSON.stringify({ role: value, at: Date.now() }), "utf8");
  } catch {
    /* a persona that did not stick is reported, not thrown */
  }

  return { persona: value === PERSONA_NONE ? "" : value };
}

/**
 * The line the SessionStart directive carries.
 *
 * @param {string} role
 * @returns {string}
 */
export function personaDirectiveLine(role) {
  return `- Persona: this session runs as **${role}**. Audit, review and plan in that voice, and say which persona you used. \`/rule-persona none\` ends it.`;
}

/**
 * The line the per-prompt re-anchor carries.
 *
 * @param {string} role
 * @returns {string}
 */
export function personaAnchorLine(role) {
  return `persona ${role}.`;
}
