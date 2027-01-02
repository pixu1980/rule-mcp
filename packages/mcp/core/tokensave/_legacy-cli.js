/**
 * @module core/tokensave/legacy-cli
 *
 * TEMPORARY: the only place rule-mcp still runs the TokenSave CLI.
 *
 * `tokensave init` and `tokensave sync` run here only when the MCP server
 * answered but does not define `tokensave_init` / `tokensave_sync`: a host
 * built on tokensave-mcp older than 0.2.7, such as `tokensave serve` from
 * TokenSave 8.0.0-rc.6. Every caller tries the lifecycle tool first
 * ({@link module:core/tokensave/lifecycle}).
 *
 * Delete this module, and `TOKENSAVE_COMMANDS` in the surface map, once the
 * supported TokenSave hosts ship tokensave-mcp 0.2.7 or later.
 *
 * @see module:core/tokensave/bin - the CLI command builder (Windows shims)
 */

import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";

import { findTokensaveBinary, tokensaveCommand } from "./_bin.js";
import { reasonOf } from "./_client-result.js";

const execFileAsync = promisify(execFile);

/** The CLI's sync-lock message, if `output` carries one. */
export function lockMessage(output) {
  return output
    .split("\n")
    .find((line) => /sync.*(?:already running|in progress|lock (?:held|busy))|index locked/i.test(line))
    ?.trim();
}

/**
 * `tokensave sync` in `projectDir`.
 *
 * @param {string} projectDir
 * @param {{ exec?: Function, timeoutMs: number, find?: Function, platform?: string }} options
 * @returns {Promise<{ synced: boolean, via?: "cli", syncedAt?: number, inProgress?: true, reason?: string }>}
 */
export async function legacySync(projectDir, { exec = execFileAsync, timeoutMs, find, platform }) {
  const command = tokensaveCommand(["sync"], { find, platform });

  try {
    const result = await exec(command.file, command.args, { cwd: projectDir, timeout: timeoutMs, ...(command.shell && { shell: true }) });
    const lock = lockMessage(`${result?.stdout ?? ""}\n${result?.stderr ?? ""}`);

    return lock ? { synced: false, inProgress: true, reason: lock } : { synced: true, via: "cli", syncedAt: Date.now() };
  } catch (error) {
    const reason = reasonOf(error);
    const lock = lockMessage(reason);

    return lock ? { synced: false, inProgress: true, reason: lock } : { synced: false, reason: reason.split("\n", 1)[0] };
  }
}

/** Run the CLI synchronously, keeping its stderr for the reason. */
function defaultRun(command, args, options) {
  return execFileSync(command, args, {
    ...options,
    stdio: ["ignore", "pipe", "pipe"],
    ...(process.platform === "win32" && /\.(?:cmd|bat)$/i.test(command) && { shell: true }),
  });
}

/**
 * `tokensave init` in `projectDir`, when the CLI is installed.
 *
 * @param {string} projectDir
 * @param {{ binary?: () => (string|undefined), run?: Function }} [options]
 * @returns {"initialized"|"existing"|"not installed"|string}
 */
export function legacyInit(projectDir, { binary = findTokensaveBinary, run = defaultRun } = {}) {
  const executable = binary();

  if (!executable) {
    return "not installed";
  }

  try {
    run(executable, ["init"], { cwd: projectDir });

    return "initialized";
  } catch (error) {
    const reason = String(error?.stderr ?? error?.message ?? error);

    return /already initiali[sz]ed/i.test(reason) ? "existing" : `failed: ${reason.split("\n", 1)[0]}`;
  }
}
