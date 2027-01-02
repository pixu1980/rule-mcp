/** Branch coverage for the stats rollups, the event window and the ledger fallbacks. */
import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const state = mkdtempSync(join(tmpdir(), "rule-stats-extra-"));
process.env.RULE_MCP_HOME = state;
process.env.RULE_MCP_NO_AUTOUPDATE = "1";
process.env.RULE_MCP_NO_CACHE = "1";

const { getProjectPaths } = await import("../../../cli/paths/index.js");
const { registerStatsTool } = await import("../_stats.js");
const { callTool } = await import("../../router/index.js");

registerStatsTool();
mkdirSync(getProjectPaths().dir, { recursive: true });
test.after(() => rmSync(state, { recursive: true, force: true }));

test("the week window drops an event without a timestamp", async () => {
  const events = [
    { tool: "rule_tool", ts: Date.now(), ms: 1 },
    { tool: "rule_tool", ms: 1 },
  ];

  writeFileSync(join(getProjectPaths().dir, "telemetry.jsonl"), events.map((event) => JSON.stringify(event)).join("\n"));

  const result = await callTool("rule_tool_stats", { scope: "week" });

  assert.match(result.content[0].text, /Last 7 days/u);
});

test("rollups with missing fields count as zero", async () => {
  writeFileSync(join(getProjectPaths().dir, "telemetry-rollup.json"), JSON.stringify([{}, { date: "2025-01-01" }]));

  const result = await callTool("rule_tool_stats", { scope: "all" });

  assert.match(result.content[0].text, /Archived days/u);
  assert.match(result.content[0].text, /0 calls/u);
});

test("the ledger defaults every missing field and prints the finite dollar figure", { skip: process.platform === "win32" }, async () => {
  const bin = mkdtempSync(join(tmpdir(), "rule-stats-bin-"));
  const fake = join(bin, "tokensave-mcp");
  const payloadFile = join(bin, "status.json");
  const stub = String.raw`#!${process.execPath}
import { readFileSync } from "node:fs";
import readline from "node:readline";
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  const msg = JSON.parse(line);
  if (msg.method === "initialize") {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "tokensave-mcp", version: "0.2.6" } } }) + "\n");
  } else if (msg.method === "tools/call") {
    const text = readFileSync(${JSON.stringify(payloadFile)}, "utf8");
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text", text }] } }) + "\n");
  }
});
`;

  writeFileSync(payloadFile, "{}");
  writeFileSync(fake, stub);
  chmodSync(fake, 0o755);
  process.env.PATH = `${bin}:${process.env.PATH}`;

  const missing = await callTool("rule_tool_stats", { scope: "session" });

  assert.match(missing.content[0].text, /0 TokenSave calls over 30d/u);

  writeFileSync(payloadFile, '{"calls":2,"range":"7d","saved_tokens":5,"usd":0.25}');

  const full = await callTool("rule_tool_stats", { scope: "session" });

  assert.match(full.content[0].text, /2 TokenSave calls over 7d saved ~5 tokens \(\$0\.25\)/u);
});
