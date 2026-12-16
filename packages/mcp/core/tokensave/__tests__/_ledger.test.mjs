/**
 * @module test/tokensave/ledger
 *
 * Contract for the savings ledger over MCP: `tokensave_gain` first, the
 * `tokensave_status` counters from a server without it, and `null` (a missing
 * number, not an error) when no server answers. The CLI is never run.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { tokensaveGain, tokensaveGainAsync } from "../_ledger.js";

const unknownTool = { ok: false, unavailable: true, kind: "unsupported", error: "unknown tool: tokensave_gain" };
const status = { ok: true, value: { server: { tool_calls: 12, approx_tokens_saved: 400, global_tokens_saved: 1600 } } };

test("tokensaveGain reads tokensave_gain with the requested range", () => {
  const calls = [];
  const gain = tokensaveGain("/tmp/p", {
    range: "7d",
    client: (tool, args, options) => {
      calls.push({ tool, args, options });

      return { ok: true, value: { range: "7d", since: 1, project: "/tmp/p", group_by: "total", saved_tokens: 10, calls: 2, usd: 0.01 } };
    },
  });

  assert.deepEqual(gain, { calls: 2, saved_tokens: 10, range: "7d", usd: 0.01 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].tool, "gain");
  assert.deepEqual(calls[0].args, { path: "/tmp/p", range: "7d" });
});

test("tokensaveGain leaves the dollar figure out when the host does not price it", () => {
  assert.deepEqual(tokensaveGain("/tmp/p", { client: () => ({ ok: true, value: { saved_tokens: 5, calls: 1 } }) }), { calls: 1, saved_tokens: 5, range: "30d" });
});

test("a server without tokensave_gain falls back to the tokensave_status counters", () => {
  const tools = [];
  const gain = tokensaveGain("/tmp/p", {
    client: (tool) => {
      tools.push(tool);

      return tool === "gain" ? unknownTool : status;
    },
  });

  assert.deepEqual(tools, ["gain", "status"]);
  assert.deepEqual(gain, { sessionCalls: 12, sessionSavedTokens: 400, totalSavedTokens: 2000 });
});

test("tokensaveGain returns null when no server answers or the payload is unusable", () => {
  assert.equal(tokensaveGain("/tmp/p", { client: () => ({ ok: false, unavailable: true, code: "ENOENT", error: "tokensave-mcp not installed" }) }), null);
  assert.equal(tokensaveGain("/tmp/p", { client: () => ({ ok: true, value: "plain" }) }), null);
  assert.equal(tokensaveGain("/tmp/p", { client: (tool) => (tool === "gain" ? unknownTool : { ok: true, value: {} }) }), null);
});

test("tokensaveGainAsync reads tokensave_gain, falls back to status, and returns null on failure", async () => {
  assert.equal((await tokensaveGainAsync("/tmp/p", { client: async () => ({ ok: true, value: { calls: 3 } }) })).calls, 3);
  assert.deepEqual(await tokensaveGainAsync("/tmp/p", { client: async (tool) => (tool === "gain" ? unknownTool : status) }), {
    sessionCalls: 12,
    sessionSavedTokens: 400,
    totalSavedTokens: 2000,
  });
  assert.equal(await tokensaveGainAsync("/tmp/p", { client: async () => ({ ok: false, unavailable: true, code: "ETIMEDOUT", error: "timed out" }) }), null);
});
