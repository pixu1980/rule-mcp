/**
 * @module core/tokensave/client-sync
 *
 * Synchronous bridge to the TokenSave MCP stdio client for callers whose public
 * API is synchronous (file-tree scan, handoff sources, project guardrails).
 *
 * Server discovery runs synchronously on the calling thread so a machine
 * without `tokensave-mcp` returns immediately without starting a worker.
 *
 * @see module:core/tokensave/client - the async MCP stdio client
 */

import { MessageChannel, receiveMessageOnPort, Worker } from "node:worker_threads";

import { resolveMcpServer } from "./_binary.js";

/** Default wall clock for one synchronous TokenSave MCP call. */
export const DEFAULT_SYNC_TIMEOUT_MS = 30_000;

/** Lazily started background worker hosting the async MCP SDK client. */
let syncWorker = null;

/** Get or spawn the unref'd MCP client worker thread. */
function getWorker() {
  if (!syncWorker) {
    syncWorker = new Worker(new URL("_client-worker.js", import.meta.url), {
      execArgv: [],
    });
    syncWorker.unref();
  }

  return syncWorker;
}

/** Shut down the background MCP worker and its pooled stdio sessions. */
export function closeSyncWorker() {
  if (!syncWorker) {
    return;
  }

  const active = syncWorker;
  syncWorker = null;
  active.postMessage({ type: "close" });
}

/**
 * Call one TokenSave MCP tool synchronously through the stdio worker bridge.
 *
 * @param {string} name - Tool name, with or without the `tokensave_` prefix
 * @param {object} [args] - Tool parameters
 * @param {{ projectDir?: string, timeoutMs?: number, env?: NodeJS.ProcessEnv, resolveServer?: Function }} [options]
 * @returns {{ ok: true, value: unknown } | { ok: false, unavailable: true, error: string }}
 */
export function callToolSync(name, args = {}, { projectDir = process.cwd(), timeoutMs = DEFAULT_SYNC_TIMEOUT_MS, env = process.env, resolveServer = resolveMcpServer } = {}) {
  const server = resolveServer({ env });

  if (!server) {
    return { ok: false, unavailable: true, kind: "transport", code: "ENOENT", error: "tokensave-mcp not installed" };
  }

  const sab = new SharedArrayBuffer(4);
  const signal = new Int32Array(sab);
  const { port1, port2 } = new MessageChannel();

  getWorker().postMessage(
    {
      sab,
      port: port2,
      name,
      args,
      projectDir,
      timeoutMs,
      env: { ...env },
      server,
    },
    [port2],
  );

  const waitState = Atomics.wait(signal, 0, 0, timeoutMs);
  const packet = receiveMessageOnPort(port1);

  port1.close();

  if (waitState === "timed-out" || !packet) {
    return { ok: false, unavailable: true, kind: "transport", code: "ETIMEDOUT", error: "MCP tool call timed out" };
  }

  return packet.message;
}
