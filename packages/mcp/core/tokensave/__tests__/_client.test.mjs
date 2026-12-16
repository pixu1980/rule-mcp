/**
 * @module test/tokensave/client
 *
 * Contract for the TokenSave MCP stdio client: tool naming, strict envelope
 * validation (`isError` and missing text blocks), session dispatch, and cleanup.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { callTool, isUnavailable } from "../_client.js";

test("callTool invokes tokensave_<name> through an injected MCP session and handles errors", async () => {
  const seen = [];
  const connect = async () => ({
    callTool: async ({ name, arguments: args }) => {
      seen.push({ name, args });
      return { content: [{ type: "text", text: '{"ok":true}' }] };
    },
    close: async () => {},
  });

  const ok = await callTool("status", { only: "x" }, { projectDir: "/tmp/p", connect });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value, { ok: true });
  assert.deepEqual(seen[0], { name: "tokensave_status", args: { only: "x" } });

  const missing = await callTool("status", {}, { resolveServer: () => null });
  assert.equal(isUnavailable(missing), true);

  const failing = await callTool(
    "nope",
    {},
    {
      connect: async () => {
        throw Object.assign(new Error("exit 1"), { stderr: "unknown tool" });
      },
    },
  );
  assert.equal(failing.ok, false);
  assert.match(failing.error, /unknown tool/);
});

/** An injected MCP session that answers every call with `envelope`, or throws `error`. */
const session = ({ envelope, error, seen = {} } = {}) => ({
  connect: async () => ({
    callTool: async (request, schema, options) => {
      Object.assign(seen, { request, options });

      if (error) {
        throw error;
      }

      return envelope;
    },
  }),
});

test("callTool distinguishes tool errors, unknown tools, transport failures and malformed output", async () => {
  const request = (options) => callTool("status", {}, session(options));
  const denied = await request({ envelope: { isError: true, content: [{ type: "text", text: "denied" }] } });

  assert.equal(denied.ok, false);
  assert.equal(denied.kind, "tool");
  assert.equal(denied.error, "denied");
  assert.equal((await request({ envelope: { isError: true, content: [{ type: "text", text: "unknown tool: tokensave_sync" }] } })).kind, "unsupported");
  assert.equal((await request({ error: new Error("MCP error -32602: unknown tool: tokensave_init") })).kind, "unsupported");
  assert.equal((await request({ error: new Error("connection closed") })).kind, "transport");
  assert.equal((await request({ envelope: { content: {} } })).kind, "malformed");
  assert.equal((await request({ envelope: null })).kind, "malformed");
});

test("callTool reports a missing server as an ENOENT transport failure", async () => {
  const result = await callTool("status", {}, { resolveServer: () => null });

  assert.equal(result.kind, "transport");
  assert.equal(result.code, "ENOENT", "the edit fallback keys on ENOENT");
});

test("callTool prefers structuredContent over the text block", async () => {
  const result = await callTool("sync", {}, session({ envelope: { structuredContent: { status: "synced" }, content: [{ type: "text", text: "summary" }] } }));

  assert.deepEqual(result, { ok: true, value: { status: "synced" } });
});

test("callTool passes cancellation and the configured timeout to the MCP request", async () => {
  const { signal } = new AbortController();
  const seen = {};
  const result = await callTool("status", {}, { signal, timeoutMs: 42, ...session({ seen, envelope: { content: [{ type: "text", text: "ok" }] } }) });

  assert.equal(result.ok, true);
  assert.equal(seen.options.signal, signal);
  assert.equal(seen.options.timeout, 42);
});

test("callTool reports the negative tool payload used by str_replace", async () => {
  const result = await callTool("str_replace", {}, session({ envelope: { content: [{ type: "text", text: '{"ok":false,"message":"old_str not found"}' }] } }));

  assert.equal(result.kind, "tool");
  assert.equal(result.error, "old_str not found");
});
