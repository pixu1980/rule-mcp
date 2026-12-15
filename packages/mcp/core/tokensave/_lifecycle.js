/**
 * @module core/tokensave/lifecycle
 *
 * The TokenSave lifecycle tools: `tokensave_init`, `tokensave_sync` and
 * `tokensave_gain` (tokensave-mcp 0.2.7, the `lifecycle` area). They create,
 * update and report on an index without the TokenSave CLI.
 *
 * Each tool takes an absolute `path`, never `graph_root`, and the server writes
 * only inside its served project or the client's roots; the stdio session
 * declares `roots` and names the project it was opened for, so both hold.
 *
 * A result tells the caller what to do next:
 *
 * - `ok`: the tool answered.
 * - `code`: the tool refused with a structured error (`INDEX_BUSY`,
 *   `NON_GIT_TARGET`, ...). It is a real answer; retrying through the CLI
 *   would only meet the same refusal.
 * - `unavailable`: no TokenSave server is installed.
 * - `unsupported`: the server answered but predates the lifecycle tools, so
 *   the caller may use {@link module:core/tokensave/legacy-cli}.
 *
 * @see module:core/tokensave/client - the MCP stdio call
 */

import { resolve } from "node:path";

import { callTool } from "./_client.js";
import { callToolSync } from "./_client-sync.js";

/**
 * Wall clock for one lifecycle call.
 *
 * Five minutes: a first `init` or a forced `sync` builds the whole graph, and
 * the server answers only when it is done (it sends no progress).
 */
export const LIFECYCLE_TIMEOUT_MS = 300_000;

/** Lifecycle error codes that mean "another writer holds the index; retry later". */
export const BUSY_CODES = new Set(["INDEX_BUSY", "LIFECYCLE_BUSY"]);

/** Terminal color codes some refusals carry from the engine's CLI-shaped messages. */
const ANSI = /\u001B\[[0-9;]*m/gu;

/** The `{ error: { code, message } }` body of a lifecycle refusal, or `null`. */
function structuredError(text) {
  try {
    const error = JSON.parse(text)?.error;

    return error && typeof error.code === "string" ? { code: error.code, reason: String(error.message ?? error.code).replaceAll(ANSI, "") } : null;
  } catch {
    return null;
  }
}

/**
 * Classify one client result for a lifecycle tool.
 *
 * @param {{ ok: boolean, value?: unknown, error?: string, code?: string }} result
 * @returns {{ ok: true, value: unknown } | { ok: false, code?: string, unavailable?: true, unsupported?: true, reason: string }}
 */
export function decodeLifecycle(result) {
  if (result?.ok) {
    return { ok: true, value: result.value };
  }

  const reason = String(result?.error ?? "TokenSave did not answer")
    .replaceAll(ANSI, "")
    .trim();
  const structured = structuredError(reason);

  if (structured) {
    return { ok: false, ...structured };
  }

  if (result?.code === "ENOENT" || /not installed/iu.test(reason)) {
    return { ok: false, unavailable: true, reason };
  }

  if (result?.code === "ETIMEDOUT" || /timed out/iu.test(reason)) {
    return { ok: false, reason };
  }

  return { ok: false, unsupported: true, reason };
}

/** The arguments and options every lifecycle call sends. */
function request(args, projectDir, timeoutMs) {
  return [
    { path: resolve(projectDir), ...args },
    { projectDir, timeoutMs },
  ];
}

/**
 * Call one lifecycle tool over MCP.
 *
 * @param {"init"|"sync"|"gain"} name
 * @param {object} [args] - Tool arguments besides `path`
 * @param {{ projectDir?: string, client?: Function, timeoutMs?: number }} [options]
 */
export async function callLifecycle(name, args = {}, { projectDir = process.cwd(), client = callTool, timeoutMs = LIFECYCLE_TIMEOUT_MS } = {}) {
  return decodeLifecycle(await client(name, ...request(args, projectDir, timeoutMs)));
}

/**
 * Call one lifecycle tool over MCP, synchronously, for callers whose API is
 * synchronous (`rule-mcp init`).
 *
 * @param {"init"|"sync"|"gain"} name
 * @param {object} [args]
 * @param {{ projectDir?: string, client?: Function, timeoutMs?: number }} [options]
 */
export function callLifecycleSync(name, args = {}, { projectDir = process.cwd(), client = callToolSync, timeoutMs = LIFECYCLE_TIMEOUT_MS } = {}) {
  return decodeLifecycle(client(name, ...request(args, projectDir, timeoutMs)));
}
