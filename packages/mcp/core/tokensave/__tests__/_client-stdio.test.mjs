/**
 * @module test/tokensave/client-stdio
 *
 * The MCP stdio client against a real child process: pooled sessions, tool
 * errors, and the `roots` the lifecycle tools authorize their writes against.
 */
import { strict as assert } from "node:assert";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

import { callTool, closeMcpSessions } from "../_client.js";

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

test("a session declares the roots capability and answers roots/list with the project directory", { skip: process.platform === "win32" }, async () => {
  const dir = mkdtempSync(join(tmpdir(), "rule-mcp-roots-"));
  const serverBin = join(dir, "tokensave-mcp");
  writeFileSync(
    serverBin,
    String.raw`#!${process.execPath}
import readline from "node:readline";
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
const send = (message) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n");
let declared = null;
let pending = null;
rl.on("line", (line) => {
  if (!line.trim()) return;
  const msg = JSON.parse(line);
  if (msg.method === "initialize") {
    declared = msg.params.capabilities;
    send({ id: msg.id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "tokensave-mcp", version: "0.2.7" } } });
  } else if (msg.method === "tools/call") {
    pending = msg.id;
    send({ id: "roots-1", method: "roots/list", params: {} });
  } else if (msg.id === "roots-1") {
    send({ id: pending, result: { content: [{ type: "text", text: JSON.stringify({ declared, roots: msg.result.roots }) }] } });
  }
});
`,
  );
  chmodSync(serverBin, 0o755);

  try {
    const env = { ...process.env, PATH: `${dir}:${process.env.PATH}` };
    const result = await callTool("init", {}, { projectDir: dir, env });

    assert.equal(result.ok, true, result.error);
    assert.ok(result.value.declared?.roots, "the lifecycle tools authorize writes against the client's roots");
    assert.deepEqual(
      result.value.roots.map((root) => root.uri),
      [pathToFileURL(dir).href],
      "the only root is the project the session was opened for",
    );
  } finally {
    await closeMcpSessions();
    rmSync(dir, { recursive: true, force: true });
  }
});
