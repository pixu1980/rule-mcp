/**
 * @module core/tokensave/sync
 *
 * Incremental TokenSave syncs after rule-mcp writes, over MCP (`tokensave_sync`).
 *
 * `rule_tool_apply` and `rule_tool_fix` change files that TokenSave's own
 * watchers may not see before the next graph read. A sync never throws: a stale
 * index is a degraded read, not a failed write. A server that predates the
 * lifecycle tools falls back to the legacy CLI for now.
 *
 * @see module:core/tokensave/lifecycle - the MCP call and its result kinds
 * @see module:core/tokensave/legacy-cli - the temporary CLI fallback
 */

import { resolve } from "node:path";

import { callTool } from "./_client.js";
import { BUSY_CODES, callLifecycle } from "./_lifecycle.js";
import { legacySync } from "./_legacy-cli.js";
import { probeFilesystem } from "./_probe.js";
import { pruneBranches } from "./_prune.js";

/**
 * Default wall clock for one incremental sync.
 *
 * Five minutes: the first sync of a large tree builds the whole graph, and a
 * timer that fires mid-write leaves an index that is neither complete nor
 * usable. Every sync after that one is incremental, so the cap only ever costs
 * a run that was going to hang.
 */
export const DEFAULT_SYNC_TIMEOUT_MS = 300_000;

/**
 * How many times a busy index is asked before the sync reports it in progress.
 *
 * A server started for this call runs its own catch-up sync first and holds
 * the lock while it does; that run is usually done in well under a second, and
 * the server does not wait for it on shutdown. Asking again is what gets this
 * write into the index.
 */
export const BUSY_ATTEMPTS = 10;

/** Pause between two attempts on a busy index. */
const BUSY_PAUSE_MS = 250;

const pending = new Map();

/** Resolve after `ms` milliseconds. */
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One sync: `tokensave_sync`, or the CLI when the server does not define it. */
async function runSync(projectDir, { client, exec, timeoutMs, find, platform, wait }) {
  let result = await callLifecycle("sync", {}, { projectDir, client, timeoutMs });

  for (let attempt = 1; attempt < BUSY_ATTEMPTS && BUSY_CODES.has(result.code); attempt += 1) {
    await wait(BUSY_PAUSE_MS);
    result = await callLifecycle("sync", {}, { projectDir, client, timeoutMs });
  }

  if (result.ok) {
    return { synced: true, via: "mcp", syncedAt: Date.now() };
  }

  if (BUSY_CODES.has(result.code)) {
    return { synced: false, inProgress: true, reason: result.reason };
  }

  if (result.unsupported) {
    return legacySync(projectDir, { exec, timeoutMs, find, platform });
  }

  return { synced: false, reason: result.reason.split("\n", 1)[0] };
}

/**
 * Sync after a write. Notifications during one run share a follow-up run,
 * because the running sync may have scanned before the latest write.
 *
 * @param {string} [projectDir]
 * @param {{ probe?: Function, client?: Function, exec?: Function, timeoutMs?: number, find?: Function, platform?: string, wait?: (ms: number) => Promise<unknown> }} [options]
 * @returns {Promise<{ synced: boolean, via?: "mcp"|"cli", syncedAt?: number, inProgress?: true, reason?: string }>}
 */
export async function syncIndex(
  projectDir = process.cwd(),
  { probe = probeFilesystem, client = callTool, exec, timeoutMs = DEFAULT_SYNC_TIMEOUT_MS, find, platform, wait = pause } = {},
) {
  if (process.env.RULE_MCP_NO_TOKENSAVE === "1" || !probe(projectDir).available) {
    return { synced: false, reason: "unavailable" };
  }

  const root = resolve(projectDir);
  const options = { probe, client, exec, timeoutMs, find, platform, wait };
  const state = pending.get(root);

  if (state) {
    state.next ??= state.current.then(() => syncIndex(root, options));

    return state.next;
  }

  const current = runSync(root, options)
    .then((result) => {
      if (result.synced) {
        pruneBranches(root, { probe, find, platform });
      }

      return result;
    })
    .finally(() => pending.delete(root));

  pending.set(root, { current });

  return current;
}
