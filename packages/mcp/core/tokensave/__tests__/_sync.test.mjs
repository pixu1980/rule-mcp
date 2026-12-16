/**
 * After rule-mcp writes, the graph is stale until TokenSave is told.
 *
 * `syncIndex` is the adapter's write-side counterpart: `tokensave_sync` over MCP
 * when a graph exists, a silent no-op when it does not, and a reported reason
 * when the server refuses. A server that predates the lifecycle tools falls
 * back to the legacy `tokensave sync`. It never throws, because a stale index
 * is a degraded read, not a failed write.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { BUSY_ATTEMPTS, DEFAULT_SYNC_TIMEOUT_MS, syncIndex } from "../_sync.js";

const available = () => ({ available: true });
const absent = () => ({ available: false });
const synced = async () => ({ ok: true, value: { status: "synced", mode: "incremental" } });
const refusal = (code, message) => async () => ({ ok: false, unavailable: true, kind: "tool", error: JSON.stringify({ error: { code, message, action: "retry" } }) });
const mustNotRun = () => {
  throw new Error("must not run");
};

test("no graph means no call and no failure", async () => {
  let called = false;
  const result = await syncIndex("/tmp/x", { probe: absent, client: () => (called = true), exec: () => (called = true) });

  assert.equal(called, false, "a project without a graph must not pay for a server");
  assert.equal(result.synced, false);
  assert.equal(result.reason, "unavailable");
});

test("a graph is synced incrementally over MCP, without the CLI", async () => {
  const calls = [];
  const result = await syncIndex("/tmp/mcp", {
    probe: available,
    client: (name, args, options) => {
      calls.push({ name, args, options });

      return synced();
    },
    exec: mustNotRun,
  });

  assert.equal(result.synced, true);
  assert.equal(result.via, "mcp");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, "sync");
  assert.deepEqual(calls[0].args, { path: "/tmp/mcp" }, "incremental sync, not a rebuild");
  assert.equal(calls[0].options.projectDir, "/tmp/mcp");
  assert.equal(calls[0].options.timeoutMs, DEFAULT_SYNC_TIMEOUT_MS, "a first sync builds the whole graph, and 120s cut it mid-write");
});

test("a busy index is retried while it frees up, since a fresh server's own catch-up holds the lock first", async () => {
  const waits = [];
  let calls = 0;
  const result = await syncIndex("/tmp/busy-then-free", {
    probe: available,
    client: () => (++calls < 3 ? refusal("INDEX_BUSY", "startup catch-up")() : synced()),
    wait: async (ms) => waits.push(ms),
    exec: mustNotRun,
  });

  assert.equal(result.synced, true);
  assert.equal(calls, 3);
  assert.equal(waits.length, 2, "one pause before each retry");
});

test("an index that stays busy is in progress, not a failure, and is not retried through the CLI", async () => {
  for (const code of ["INDEX_BUSY", "LIFECYCLE_BUSY"]) {
    let calls = 0;
    const result = await syncIndex(`/tmp/busy-${code}`, {
      probe: available,
      client: (...args) => {
        calls += 1;

        return refusal(code, "index locked")(...args);
      },
      wait: async () => {},
      exec: mustNotRun,
    });

    assert.equal(result.synced, false);
    assert.equal(result.inProgress, true, code);
    assert.match(result.reason, /index locked/u);
    assert.equal(calls, BUSY_ATTEMPTS, "the wait is bounded");
  }
});

test("a refusing server reports why instead of throwing", async () => {
  const result = await syncIndex("/tmp/refused", { probe: available, client: refusal("NOT_INITIALIZED", "no index here\nrun tokensave_init"), exec: mustNotRun });

  assert.deepEqual(result, { synced: false, reason: "no index here" });
});

test("the env switch disables the call entirely", async () => {
  const previous = process.env.RULE_MCP_NO_TOKENSAVE;
  process.env.RULE_MCP_NO_TOKENSAVE = "1";

  try {
    const result = await syncIndex("/tmp/x", { probe: available, client: mustNotRun, exec: mustNotRun });

    assert.equal(result.synced, false);
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_NO_TOKENSAVE;
    } else {
      process.env.RULE_MCP_NO_TOKENSAVE = previous;
    }
  }
});

test("concurrent write notifications share a queued sync that covers both writes", async () => {
  let runs = 0;
  const { promise: firstRun, resolve: release } = Promise.withResolvers();
  const options = { probe: available, client: () => (++runs === 1 ? firstRun.then(synced) : synced()) };

  const first = syncIndex("/tmp/coalesced", options);
  const second = syncIndex("/tmp/coalesced", options);
  const third = syncIndex("/tmp/coalesced", options);

  await Promise.resolve();
  assert.equal(runs, 1);
  release();

  assert.equal((await first).synced, true);
  assert.equal((await second).synced, true);
  assert.equal((await third).synced, true);
  assert.equal(runs, 2);
});
