/**
 * @module core/tokensave/client-worker
 *
 * Worker thread hosting the async MCP stdio client for synchronous callers.
 */

import { parentPort } from "node:worker_threads";

import { callTool, closeMcpSessions } from "./_client.js";

parentPort.on("message", async (message) => {
  if (message.type === "close") {
    await closeMcpSessions();
    parentPort.close();

    return;
  }

  const { sab, port, name, args, projectDir, timeoutMs, env, server } = message;
  const result = await callTool(name, args, {
    projectDir,
    timeoutMs,
    env,
    resolveServer: () => server,
  });

  port.postMessage(result);
  port.close();

  const signal = new Int32Array(sab);

  Atomics.store(signal, 0, 1);
  Atomics.notify(signal, 0, 1);
});
