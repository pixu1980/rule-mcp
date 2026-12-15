/**
 * @module test/tokensave/client-result
 *
 * Contract for turning a TokenSave MCP answer into a result: tool naming,
 * strict envelope validation (`isError`, missing text blocks) and the failure
 * kinds callers branch on.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { TokensaveUnavailableError } from "../_client.js";
import { mcpToolName, parseToolEnvelope, reasonOf, unwrapToolResult } from "../_client-result.js";

test("mcpToolName prefixes bare names and preserves tokensave_ names", () => {
  assert.equal(mcpToolName("status"), "tokensave_status");
  assert.equal(mcpToolName("tokensave_files"), "tokensave_files");
});

test("parseToolEnvelope unwraps JSON, preserves plain text, and rejects empty or error envelopes", () => {
  assert.deepEqual(parseToolEnvelope({ content: [{ type: "text", text: '{"node_count":3}' }] }), { node_count: 3 });
  assert.equal(parseToolEnvelope({ content: [{ type: "text", text: "plain" }] }), "plain");
  assert.equal(parseToolEnvelope({}), null);
  assert.equal(parseToolEnvelope({ isError: true, content: [{ type: "text", text: "boom" }] }), null);
});

test("unwrapToolResult refuses isError and envelopes without a text item", () => {
  const err = unwrapToolResult({ isError: true, content: [{ type: "text", text: "write failed" }] });
  assert.deepEqual(err, { ok: false, unavailable: true, kind: "tool", error: "write failed" });

  const bareErr = unwrapToolResult({ isError: true });
  assert.equal(bareErr.ok, false);
  assert.equal(bareErr.unavailable, true);

  const empty = unwrapToolResult({ content: [{ type: "image", data: "x" }] });
  assert.equal(empty.ok, false);
  assert.equal(empty.unavailable, true);
  assert.equal(unwrapToolResult(null).ok, false);
});

test("TokensaveUnavailableError and reasonOf preserve diagnostics", () => {
  const error = new TokensaveUnavailableError("no server");
  assert.equal(error.name, "TokensaveUnavailableError");
  assert.equal(reasonOf({ message: "plain" }), "plain");
  assert.equal(reasonOf("raw"), "raw");
});
