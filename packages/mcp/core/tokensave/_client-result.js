/**
 * @module core/tokensave/client-result
 *
 * How a TokenSave MCP answer becomes a result: `{ ok: true, value }`, or a
 * failure whose `kind` says why - `tool` (the tool answered with an error),
 * `unsupported` (the server does not define it), `malformed` (no usable
 * payload) or `transport` (the server could not be reached or answered).
 *
 * @see module:core/tokensave/client - the MCP stdio call
 */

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

/** The server's refusal of a tool name it does not define. */
const UNKNOWN_TOOL = /unknown tool:/iu;

/** A tool-level failure, `unsupported` when the server does not know the tool. */
function toolFailure(error) {
  return { ok: false, unavailable: true, kind: UNKNOWN_TOOL.test(error) ? "unsupported" : "tool", error };
}

/**
 * Validate an MCP `tools/call` response and classify every failure.
 *
 * `kind` tells callers why a call could not be served: `tool` (the tool
 * answered with an error), `unsupported` (the server does not define it),
 * `malformed` (no usable payload) or, from {@link callTool}, `transport`.
 * `structuredContent` wins over the text block when the server sends both.
 */
export function unwrapToolResult(envelope) {
  if (!envelope || typeof envelope !== "object" || !Array.isArray(envelope.content)) {
    return { ok: false, unavailable: true, kind: "malformed", error: "empty tool response" };
  }

  const item = firstTextItem(envelope);

  if (envelope.isError === true) {
    const text = (item?.text ?? "").trim() || (envelope.structuredContent ? JSON.stringify(envelope.structuredContent) : "") || "tool error";

    return toolFailure(text);
  }

  if (!item && envelope.structuredContent === undefined) {
    return { ok: false, unavailable: true, kind: "malformed", error: "missing text content in tool response" };
  }

  const value = envelope.structuredContent ?? parseToolEnvelope(envelope);

  if (value?.ok === false) {
    return toolFailure(value.message || "TokenSave tool reported an error");
  }

  return { ok: true, value };
}

/** A transport failure, classifying an `unknown tool` JSON-RPC error as unsupported. */
export function transportFailure(error) {
  const reason = reasonOf(error);

  return { ok: false, unavailable: true, kind: UNKNOWN_TOOL.test(reason) ? "unsupported" : "transport", code: error?.code, error: reason };
}

/** A one-line reason from a transport or child-process failure. */
export function reasonOf(error) {
  return String(error?.stderr || error?.message || error).trim();
}
