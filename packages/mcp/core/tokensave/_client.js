/**
 * @module core/tokensave/client
 *
 * The one place that talks to `tokensave-mcp` (or `tokensave serve`) over MCP stdio.
 *
 * Every call dispatches `tools/call` for `tokensave_<name>` through the MCP SDK
 * stdio client, pooling sessions briefly per `(command, mtime, projectDir)` so
 * bursts share one server handshake and idle servers close stdin cleanly.
 *
 * @see module:core/tokensave/binary - server binary discovery
 * @see module:core/tokensave/fallback - the branching helper
 */

import { resolveMcpServer } from "./_binary.js";
import { acquireSession, evictSession, releaseSession } from "./_client-sessions.js";

export { closeMcpSessions } from "./_client-sessions.js";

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

/** Whether a result should be treated by fallback callers as graph unavailable. */
export function isUnavailable(result) {
  return Boolean(result && typeof result === "object" && result.unavailable === true);
}

/** Normalize a bare tool name (`status`) to its MCP name (`tokensave_status`). */
export function mcpToolName(name) {
  return name.startsWith("tokensave_") ? name : `tokensave_${name}`;
}

/** First text block inside an MCP `tools/call` envelope, or `undefined`. */
function firstTextItem(envelope) {
  const items = Array.isArray(envelope?.content) ? envelope.content : [];

  return items.find((entry) => entry?.type === "text" && typeof entry.text === "string");
}

/**
 * Unwrap the MCP text envelope into a parsed JSON value or plain string.
 *
 * Returns `null` when the envelope marks `isError: true` or carries no text item.
 */
export function parseToolEnvelope(envelope) {
  if (envelope?.isError === true) {
    return null;
  }

  const item = firstTextItem(envelope);

  if (!item) {
    return null;
  }

  try {
    return JSON.parse(item.text);
  } catch {
    return item.text;
  }
}

/** Validate an MCP `tools/call` response and turn `isError` or empty content into unavailable. */
export function unwrapToolResult(envelope) {
  if (!envelope || typeof envelope !== "object") {
    return { ok: false, unavailable: true, error: "empty tool response" };
  }

  const item = firstTextItem(envelope);

  if (envelope.isError === true) {
    return { ok: false, unavailable: true, error: (item?.text ?? "").trim() || "tool error" };
  }

  if (!item) {
    return { ok: false, unavailable: true, error: "missing text content in tool response" };
  }

  return { ok: true, value: parseToolEnvelope(envelope) };
}

/** A one-line reason from a transport or child-process failure. */
export function reasonOf(error) {
  return String(error?.stderr || error?.message || error).trim();
}

/** Call one TokenSave MCP tool over stdio (`tokensave_<name>`). */
export async function callTool(name, args = {}, { projectDir = process.cwd(), timeoutMs = DEFAULT_TIMEOUT_MS, env = process.env, resolveServer = resolveMcpServer, connect } = {}) {
  const toolName = mcpToolName(name);

  if (typeof connect === "function") {
    try {
      const session = await connect({ projectDir, env });
      const envelope = await session.callTool({ name: toolName, arguments: args }, undefined, { timeout: timeoutMs });
      await session.close?.();

      return unwrapToolResult(envelope);
    } catch (error) {
      return { ok: false, unavailable: true, error: reasonOf(error) };
    }
  }

  const server = resolveServer({ env });

  if (!server) {
    return { ok: false, unavailable: true, error: "tokensave-mcp not installed" };
  }

  let handle;

  try {
    handle = await acquireSession(server, projectDir, env);
    const envelope = await handle.entry.client.callTool({ name: toolName, arguments: args }, undefined, { timeout: timeoutMs });

    releaseSession(handle.key, handle.entry);

    return unwrapToolResult(envelope);
  } catch (error) {
    if (handle) {
      await evictSession(handle.key, handle.entry);
    }

    return { ok: false, unavailable: true, error: reasonOf(error) };
  }
}
