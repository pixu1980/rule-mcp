/**
 * The sync's temporary CLI fallback: a server that answers but predates
 * `tokensave_sync` (tokensave-mcp < 0.2.7) gets the legacy `tokensave sync`,
 * whose lock message and failures are reported, never thrown.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { syncIndex } from "../_sync.js";

const available = () => ({ available: true });
const unknownTool = async () => ({ ok: false, unavailable: true, kind: "unsupported", error: "unknown tool: tokensave_sync" });

test("a server that predates tokensave_sync falls back to the legacy CLI", async () => {
  const calls = [];
  const result = await syncIndex("/tmp/legacy", {
    probe: available,
    client: unknownTool,
    exec: async (file, args, options) => {
      calls.push({ file, args, options });

      return { stdout: "", stderr: "" };
    },
  });

  assert.equal(result.synced, true);
  assert.equal(result.via, "cli");
  assert.deepEqual(calls[0].args, ["sync"]);
  assert.equal(calls[0].options.cwd, "/tmp/legacy");
  assert.equal(calls[0].options.timeout, 300_000, "the cap reaches the child process");
});

test("the legacy CLI's lock message and failures are reported, not thrown", async () => {
  const locked = await syncIndex("/tmp/legacy-locked", { probe: available, client: unknownTool, exec: async () => ({ stdout: "sync already running\n" }) });
  const failed = await syncIndex("/tmp/legacy-failed", {
    probe: available,
    client: unknownTool,
    exec: async () => {
      throw Object.assign(new Error("exited"), { stderr: "disk full" });
    },
  });

  assert.equal(locked.inProgress, true);
  assert.deepEqual(failed, { synced: false, reason: "disk full" });
});
