/**
 * Synchronous MCP bridge (`callToolSync`): missing server fast-path, live
 * stdio round-trip through `tokensave-mcp`, and `isError` rejection.
 */
import { strict as assert } from "node:assert";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { callToolSync, closeSyncWorker } from "../_client-sync.js";

test("an absent server on PATH reports unavailable synchronously, never ok", (t) => {
  const path = process.env.PATH;
  process.env.PATH = "";

  t.after(() => {
    process.env.PATH = path;
  });

  const result = callToolSync("status", {}, { projectDir: process.cwd() });

  assert.equal(result.ok, false);
  assert.equal(result.unavailable, true);
  assert.ok(result.error, "the reason is recorded");
});

test("callToolSync speaks MCP over stdio to tokensave-mcp and surfaces tool errors", { skip: process.platform === "win32" }, (t) => {
  const dir = mkdtempSync(join(tmpdir(), "rule-mcp-sync-stdio-"));
  const serverBin = join(dir, "tokensave-mcp");
  const prevPath = process.env.PATH;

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
    if (msg.params.name === "tokensave_bad") {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { isError: true, content: [{ type: "text", text: "denied" }] } }) + "\n");
    } else {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text", text: JSON.stringify({ tool: msg.params.name, args: msg.params.arguments }) }] } }) + "\n");
    }
  }
});
`,
  );
  chmodSync(serverBin, 0o755);
  process.env.PATH = `${dir}:${prevPath}`;

  t.after(() => {
    process.env.PATH = prevPath;
    closeSyncWorker();
    rmSync(dir, { recursive: true, force: true });
  });

  const ok = callToolSync("status", { detail: true }, { projectDir: dir });
  assert.equal(ok.ok, true, ok.error);
  assert.deepEqual(ok.value, { tool: "tokensave_status", args: { detail: true } });

  const bad = callToolSync("bad", {}, { projectDir: dir });
  assert.equal(bad.ok, false);
  assert.equal(bad.unavailable, true);
  assert.equal(bad.error, "denied");
});
