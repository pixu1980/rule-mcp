/**
 * @module core/tokensave/client
 *
 * The one place that talks to `tokensave-mcp` (or `tokensave serve`) over MCP stdio.
 *
 * Every call dispatches `tools/call` for `tokensave_<name>` through the MCP SDK
 * stdio client, pooling sessions briefly per `(command, mtime, projectDir)` so
 * bursts share one server handshake and idle servers close stdin cleanly.
 *
 * Failures carry a kind so callers can distinguish transport failures, tools
 * the server does not define, tool errors, and malformed envelopes
 * ({@link module:core/tokensave/client-result}).
 *
 * @see module:core/tokensave/binary - server binary discovery
 * @see module:core/tokensave/fallback - the branching helper
 */

import { resolveMcpServer } from "./_binary.js";
import { acquireSession, evictSession, releaseSession } from "./_client-sessions.js";
import { mcpToolName, transportFailure, unwrapToolResult } from "./_client-result.js";

export { closeMcpSessions } from "./_client-sessions.js";
export { isUnavailable, mcpToolName, parseToolEnvelope, reasonOf, transportFailure, unwrapToolResult } from "./_client-result.js";

/** Default wall clock for one TokenSave MCP call. */
export const DEFAULT_TIMEOUT_MS = 30_000;

/** Raised when the graph or the MCP server cannot answer. */
export class TokensaveUnavailableError extends Error {
  /** @param {string} message - Why the call could not be served. */
  constructor(message) {
    super(message);
    this.name = "TokensaveUnavailableError";
  }
}

/** Call one TokenSave MCP tool over stdio (`tokensave_<name>`). */
export async function callTool(
  name,
  args = {},
  { projectDir = process.cwd(), timeoutMs = DEFAULT_TIMEOUT_MS, signal, env = process.env, resolveServer = resolveMcpServer, connect } = {},
) {
  const toolName = mcpToolName(name);
  const requestOptions = { timeout: timeoutMs, ...(signal && { signal }) };

  if (typeof connect === "function") {
    try {
      const session = await connect({ projectDir, env });
      const envelope = await session.callTool({ name: toolName, arguments: args }, undefined, requestOptions);
      await session.close?.();

      return unwrapToolResult(envelope);
    } catch (error) {
      return transportFailure(error);
    }
  }

  const server = resolveServer({ env });

  if (!server) {
    return { ok: false, unavailable: true, kind: "transport", code: "ENOENT", error: "tokensave-mcp not installed" };
  }

  let handle;

  try {
    handle = await acquireSession(server, projectDir, env);
    const envelope = await handle.entry.client.callTool({ name: toolName, arguments: args }, undefined, requestOptions);

    releaseSession(handle.key, handle.entry);

    return unwrapToolResult(envelope);
  } catch (error) {
    if (handle) {
      await evictSession(handle.key, handle.entry);
    }

    return transportFailure(error);
  }
}
