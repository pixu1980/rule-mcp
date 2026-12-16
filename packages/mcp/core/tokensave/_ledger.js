/**
 * @module core/tokensave/ledger
 *
 * The TokenSave savings ledger for the stats tool, read over MCP.
 *
 * `tokensave_gain` (tokensave-mcp 0.2.7) answers like `tokensave gain`: tokens
 * saved and calls over a range, with a dollar figure when the host prices it. A
 * server without it still reports its counters through `tokensave_status`
 * (`server.approx_tokens_saved`, `server.global_tokens_saved`,
 * `server.tool_calls`), so the ledger never needs the CLI.
 *
 * The ledger is global to the machine, so a failure to read it is a missing
 * number, not an error: the local telemetry the stats tool already reports
 * stands on its own.
 */

import { callTool } from "./_client.js";
import { callToolSync } from "./_client-sync.js";
import { callLifecycle, callLifecycleSync } from "./_lifecycle.js";

/** The default window the ledger reports. */
export const DEFAULT_RANGE = "30d";

/** Wall clock for one ledger read: a read-only query, not an index build. */
const LEDGER_TIMEOUT_MS = 10_000;

/** A `tokensave_gain` payload as the stats tool reads it. */
function fromGain(value, range) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const gain = { calls: Number(value.calls) || 0, saved_tokens: Number(value.saved_tokens) || 0, range: typeof value.range === "string" ? value.range : range };

  return Number.isFinite(value.usd) ? { ...gain, usd: value.usd } : gain;
}

/** The session and machine-wide counters `tokensave_status` reports. */
function fromStatus(result) {
  const server = result.ok && result.value && typeof result.value === "object" ? result.value.server : null;

  if (!server || typeof server !== "object") {
    return null;
  }

  const sessionSavedTokens = Number(server.approx_tokens_saved) || 0;
  const session = { sessionCalls: Number(server.tool_calls) || 0, sessionSavedTokens };

  return Number.isFinite(server.global_tokens_saved) ? { ...session, totalSavedTokens: sessionSavedTokens + server.global_tokens_saved } : session;
}

/**
 * The TokenSave savings ledger, or `null` when the MCP server cannot answer.
 *
 * @param {string} [projectDir]
 * @param {{ range?: string, client?: Function }} [options]
 * @returns {{ saved_tokens: number, calls: number, range: string, usd?: number } | { sessionCalls: number, sessionSavedTokens: number, totalSavedTokens?: number } | null}
 */
export function tokensaveGain(projectDir = process.cwd(), { range = DEFAULT_RANGE, client = callToolSync } = {}) {
  const gain = callLifecycleSync("gain", { range }, { projectDir, client, timeoutMs: LEDGER_TIMEOUT_MS });

  if (gain.ok) {
    return fromGain(gain.value, range);
  }

  return gain.unsupported ? fromStatus(client("status", {}, { projectDir, timeoutMs: LEDGER_TIMEOUT_MS })) : null;
}

/**
 * The TokenSave savings ledger asynchronously, or `null` when it cannot be read.
 *
 * @param {string} [projectDir]
 * @param {{ range?: string, client?: Function }} [options]
 * @returns {Promise<ReturnType<typeof tokensaveGain>>}
 */
export async function tokensaveGainAsync(projectDir = process.cwd(), { range = DEFAULT_RANGE, client = callTool } = {}) {
  const gain = await callLifecycle("gain", { range }, { projectDir, client, timeoutMs: LEDGER_TIMEOUT_MS });

  if (gain.ok) {
    return fromGain(gain.value, range);
  }

  return gain.unsupported ? fromStatus(await client("status", {}, { projectDir, timeoutMs: LEDGER_TIMEOUT_MS })) : null;
}
