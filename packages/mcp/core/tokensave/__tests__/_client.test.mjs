/**
 * @module test/tokensave/client
 *
 * Contract for the TokenSave MCP stdio client: tool naming, strict envelope
 * validation (`isError` and missing text blocks), session dispatch, and cleanup.
 */
import { strict as assert } from "node:assert";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { callTool, closeMcpSessions, isUnavailable, mcpToolName, parseToolEnvelope, reasonOf, TokensaveUnavailableError, unwrapToolResult } from "../_client.js";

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
  assert.deepEqual(err, { ok: false, unavailable: true, error: "write failed" });

  const bareErr = unwrapToolResult({ isError: true });
  assert.equal(bareErr.ok, false);
  assert.equal(bareErr.unavailable, true);

  const empty = unwrapToolResult({ content: [{ type: "image", data: "x" }] });
  assert.equal(empty.ok, false);
  assert.equal(empty.unavailable, true);
  assert.equal(unwrapToolResult(null).ok, false);
});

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

test("callTool speaks MCP stdio end-to-end with a tokensave-mcp server executable", { skip: process.platform === "win32" }, async () => {
  const dir = mkdtempSync(join(tmpdir(), "rule-mcp-stdio-"));
  const serverBin = join(dir, "tokensave-mcp");
  writeFileSync(
    serverBin,
    String.raw`#!${process.execPath}
import readline from "node:readline";
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  const msg = JSON.parse(line);
  if (msg.method === "initialize") {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "tokensave-mcp", version: "0.2.6" } } }) + "\n");
  } else if (msg.method === "tools/call") {
    const isError = msg.params.name === "tokensave_fail";
    const payload = isError ? "refused" : JSON.stringify({ echoed: msg.params.name, cwd: process.cwd(), pid: process.pid });
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { isError, content: [{ type: "text", text: payload }] } }) + "\n");
  }
});
`,
  );
  chmodSync(serverBin, 0o755);

  try {
    const env = { ...process.env, PATH: `${dir}:${process.env.PATH}` };
    const options = { projectDir: dir, env };
    const [first, concurrent] = await Promise.all([callTool("status", {}, options), callTool("files", {}, options)]);
    assert.equal(first.ok, true, first.error);
    assert.equal(concurrent.ok, true, concurrent.error);
    assert.equal(first.value.echoed, "tokensave_status");
    assert.equal(concurrent.value.echoed, "tokensave_files");
    assert.equal(concurrent.value.pid, first.value.pid, "concurrent calls share the starting server");

    const second = await callTool("fail", {}, { projectDir: dir, env });
    assert.equal(second.ok, false);
    assert.equal(second.error, "refused");
  } finally {
    await closeMcpSessions();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("TokensaveUnavailableError and reasonOf preserve diagnostics", () => {
  const error = new TokensaveUnavailableError("no server");
  assert.equal(error.name, "TokensaveUnavailableError");
  assert.equal(reasonOf({ message: "plain" }), "plain");
  assert.equal(reasonOf("raw"), "raw");
});
