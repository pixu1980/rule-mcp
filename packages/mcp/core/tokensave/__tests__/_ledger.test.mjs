/**
 * @module test/tokensave/ledger
 *
 * Contract for the savings ledger over MCP (`tokensave_status`): derive local
 * and global savings from `server`, accept explicit ledger shapes, and return
 * `null` when the MCP server is unavailable.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { tokensaveGain } from "../_ledger.js";

test("tokensaveGain sums session and global savings from tokensave_status server stats", () => {
  const calls = [];
  const client = (tool, args, options) => {
    calls.push({ tool, args, options });
    return {
      ok: true,
      value: {
        server: {
          tool_calls: 12,
          approx_tokens_saved: 400,
          global_tokens_saved: 1600,
        },
      },
    };
  };

  const gain = tokensaveGain("/tmp/p", { client });

  assert.equal(calls[0].tool, "status");
  assert.deepEqual(gain, { sessionCalls: 12, sessionSavedTokens: 400, totalSavedTokens: 2000 });
});

test("tokensaveGain preserves explicit ledger fields and defaults bare status objects", () => {
  const explicit = tokensaveGain("/tmp/p", {
    client: () => ({ ok: true, value: { saved_tokens: 10, calls: 2, usd: 0.01, range: "7d" } }),
  });

  assert.deepEqual(explicit, { calls: 2, saved_tokens: 10, usd: 0.01, range: "7d" });

  const bare = tokensaveGain("/tmp/p", { client: () => ({ ok: true, value: {} }) });
  assert.deepEqual(bare, { calls: 0, saved_tokens: 0, range: "30d" });
});

test("tokensaveGain returns null when the MCP call fails or returns non-object output", () => {
  assert.equal(tokensaveGain("/tmp/p", { client: () => ({ ok: false, unavailable: true }) }), null);
  assert.equal(tokensaveGain("/tmp/p", { client: () => ({ ok: true, value: "plain" }) }), null);
});
