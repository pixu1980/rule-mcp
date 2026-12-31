/**
 * @module core/team/spawn-text
 *
 * The text a spawned worker reads: the bootstrap, the desktop instruction and
 * the nudge a lead sends to a member on its own host.
 */

import { nativeSessionHint } from "./_native-session.js";

/**
 * The bootstrap a worker reads first. It names every argument `join` reads, since
 * a join without the session id binds nothing.
 *
 * @param {{ teamId: string, name: string, role: string, host?: string, runtime?: string, setup?: string }} options
 * @returns {string}
 */
export function bootstrapFor({ teamId, name, role, host, runtime = "local", setup }) {
  return [
    `You are ${name}, the ${role} member of team ${teamId}.`,
    `Join first: \`rule_tool_team\` with action=join, teamId=${teamId}, member=${name}, host=${host ?? "<your host>"}, runtime=${runtime}, sessionId=<your session id>.`,
    nativeSessionHint(host),
    "Then read your ledger, acknowledge the items you were given and do the step they name. Do not run anyone else's step.",
    ...(setup ? [`Setup the roster names for this worktree: ${setup}`] : []),
  ].join(" ");
}

/**
 * The instruction a person follows when the worker starts in a desktop app.
 *
 * The app has no argv: it starts a session with its own function, and the worker
 * joins by tool call. The instruction names both, and the bootstrap is the text
 * to paste, so the app path is a procedure rather than a guess.
 *
 * @param {{ member: object, bootstrap: string, worktree?: string }} options
 * @returns {string}
 */
export function desktopInstruction({ member, bootstrap, worktree }) {
  return [
    `Start a new ${member.host} session in the desktop app${worktree ? ` on the worktree at ${worktree}` : ""}.`,
    `Name it "${member.name}" and paste this bootstrap:`,
    "",
    bootstrap,
    "",
    "The session joins with a tool call; nothing is started from this terminal.",
  ].join("\n");
}

/**
 * The nudge a lead sends when it shares a host with a member: the item id, and
 * nothing the member could mistake for an instruction.
 *
 * @param {{ record: object, member: object, itemId: string }} options
 * @returns {string} the nudge, or "" when the hosts differ
 */
export function deliverNudge({ record, member, itemId }) {
  return record?.lead?.host === member?.host ? `intercom item ${itemId} is ready; read the ledger` : "";
}
