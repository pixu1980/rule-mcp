/**
 * @module core/tokensave/ledger
 *
 * The TokenSave savings ledger, read over MCP (`tokensave_status`) for the
 * stats tool without requiring the `tokensave gain` CLI subcommand.
 *
 * `tokensave_status` answers even when the working directory has no local
 * `.tokensave/` graph, reporting session and global ledger totals under
 * `server` (`approx_tokens_saved`, `global_tokens_saved`, `tool_calls`).
 */

import { callToolSync } from "./_client-sync.js";

/** The default window label reported when the server does not carry one. */
export const DEFAULT_RANGE = "30d";

/**
 * The TokenSave savings ledger, or `null` when the MCP server cannot answer.
 *
 * @param {string} [projectDir]
 * @param {{ range?: string, client?: Function }} [options]
 * @returns {{ sessionCalls: number, sessionSavedTokens: number, totalSavedTokens?: number } | { saved_tokens: number, calls: number, range: string, usd?: number } | null}
 */
export function tokensaveGain(projectDir = process.cwd(), { range = DEFAULT_RANGE, client = callToolSync } = {}) {
  const result = client("status", {}, { projectDir });

  if (!result.ok || !result.value || typeof result.value !== "object") {
    return null;
  }

  const payload = result.value;
  const server = payload.server;

  if (server && typeof server === "object") {
    const sessionSavedTokens = Number(server.approx_tokens_saved) || 0;
    const session = { sessionCalls: Number(server.tool_calls) || 0, sessionSavedTokens };

    return Number.isFinite(server.global_tokens_saved) ? { ...session, totalSavedTokens: sessionSavedTokens + server.global_tokens_saved } : session;
  }

  const calls = Number(payload.calls) || 0;
  const savedTokens = Number(payload.saved_tokens) || 0;
  const gainRange = typeof payload.range === "string" ? payload.range : range;

  return Number.isFinite(payload.usd) ? { calls, saved_tokens: savedTokens, range: gainRange, usd: payload.usd } : { calls, saved_tokens: savedTokens, range: gainRange };
}
