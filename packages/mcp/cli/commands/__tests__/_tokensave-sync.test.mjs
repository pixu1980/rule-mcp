/**
 * `rule-mcp tokensave-sync`: the git hooks' sync, over MCP.
 *
 * The exit code separates a refused sync from the states a hook must accept
 * silently: synced, nothing to sync, and another writer holding the index.
 */
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { test } from "node:test";

import { describeSync, tokensaveSyncCommand } from "../_tokensave-sync.js";

/** Run the command with an injected sync and capture what it prints. */
async function run(result, options = {}) {
  const lines = [];
  const seen = [];
  const code = await tokensaveSyncCommand({
    ...options,
    sync: async (dir) => {
      seen.push(dir);

      return result;
    },
    write: (line) => lines.push(line),
  });

  return { code, lines, seen };
}

test("a synced graph, no graph and a busy index all exit 0", async () => {
  for (const result of [
    { synced: true, via: "mcp" },
    { synced: false, reason: "unavailable" },
    { synced: false, inProgress: true, reason: "INDEX_BUSY" },
  ]) {
    assert.equal((await run(result)).code, 0, JSON.stringify(result));
  }
});

test("a refused sync exits 1 and says why", async () => {
  const { code, lines } = await run({ synced: false, reason: "no index here" });

  assert.equal(code, 1);
  assert.deepEqual(lines, ["tokensave: sync failed: no index here"]);
});

test("the directory is resolved, and --json prints the raw result", async () => {
  const { lines, seen } = await run({ synced: true, via: "mcp" }, { projectDir: ".", json: true });

  assert.deepEqual(seen, [resolve(".")]);
  assert.deepEqual(JSON.parse(lines[0]), { synced: true, via: "mcp" });
});

test("describeSync names how the graph was synced", () => {
  assert.equal(describeSync({ synced: true, via: "mcp" }), "tokensave: synced (mcp)");
  assert.equal(describeSync({ synced: true, via: "cli" }), "tokensave: synced (cli)");
  assert.equal(describeSync({ synced: false, reason: "unavailable" }), "tokensave: no graph to sync");
});
