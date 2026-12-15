/** MCP stdio sessions shared by calls for the same executable and project directory. */

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

/** Idle window before a pooled stdio session closes its stdin. */
const DEFAULT_IDLE_MS = 100;

/** Active pooled sessions keyed by `command\0mtime\0projectDir`. */
const sessions = new Map();

/** Close and evict one pooled session. */
export async function evictSession(key, entry = sessions.get(key)) {
  if (!entry || sessions.get(key) !== entry) {
    return;
  }

  sessions.delete(key);
  clearTimeout(entry.timer);
  await entry.client.close().catch(() => {});
}

/** Borrow or open a pooled stdio MCP session for `server` in `projectDir`. */
export async function acquireSession(server, projectDir, env) {
  const key = `${server.command}\0${server.mtimeMs ?? 0}\0${projectDir}`;
  const existing = sessions.get(key);

  if (existing) {
    clearTimeout(existing.timer);
    existing.inFlight += 1;
    await existing.connected;

    return { key, entry: existing };
  }

  const transport = new StdioClientTransport({
    command: server.command,
    args: server.args,
    cwd: projectDir,
    env,
    stderr: "ignore",
  });
  const client = new Client({ name: "rule-mcp", version: "0.2.1" }, { capabilities: {} });

  const entry = { client, timer: null, inFlight: 1, connected: null };

  client.onclose = () => {
    if (sessions.get(key) === entry) {
      sessions.delete(key);
    }

    clearTimeout(entry.timer);
  };
  entry.connected = client.connect(transport);
  sessions.set(key, entry);

  try {
    await entry.connected;
  } catch (error) {
    await evictSession(key, entry);
    throw error;
  }

  return { key, entry };
}

/** Release a borrowed session and arm its idle shutdown timer. */
export function releaseSession(key, entry, idleMs = DEFAULT_IDLE_MS) {
  entry.inFlight = Math.max(0, entry.inFlight - 1);

  if (entry.inFlight !== 0 || sessions.get(key) !== entry) {
    return;
  }

  entry.timer = setTimeout(() => {
    void evictSession(key);
  }, idleMs);
  entry.timer.unref();
}

/** Close every pooled MCP stdio session immediately. */
export async function closeMcpSessions() {
  await Promise.all([...sessions.keys()].map((key) => evictSession(key)));
}
