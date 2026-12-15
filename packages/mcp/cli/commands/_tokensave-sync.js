/**
 * @module cli/commands/tokensave-sync
 *
 * `rule-mcp tokensave-sync`: one incremental sync of the project's code graph.
 *
 * Exit 0 when the graph was synced, when there is no graph to sync and when
 * another writer holds the index; exit 1 when the sync was refused. The git
 * hooks discard both, because a stale index must never fail a commit.
 */

import { resolve } from "node:path";

import { closeMcpSessions } from "../../core/tokensave/_client.js";
import { pruneBranches } from "../../core/tokensave/_prune.js";
import { syncIndex } from "../../core/tokensave/_sync.js";

/** One line for a sync result. */
export function describeSync(result) {
  if (result.synced) {
    return `tokensave: synced${result.via ? ` (${result.via})` : ""}`;
  }

  if (result.reason === "unavailable") {
    return "tokensave: no graph to sync";
  }

  return `tokensave: ${result.inProgress ? "sync in progress" : "sync failed"}: ${result.reason}`;
}

/**
 * Sync the graph of `projectDir` and report it.
 *
 * @param {{ projectDir?: string, json?: boolean, sync?: typeof syncIndex, write?: (line: string) => void }} [options]
 * @returns {Promise<number>} the exit code
 */
export async function tokensaveSyncCommand({ projectDir, json = false, sync = syncIndex, write = (line) => process.stdout.write(`${line}\n`) } = {}) {
  const root = resolve(projectDir ?? process.cwd());

  try {
    const result = await sync(root);

    if (!result.synced && result.reason !== "unavailable") {
      pruneBranches(root);
    }

    write(json ? JSON.stringify(result) : describeSync(result));

    return result.synced || result.inProgress || result.reason === "unavailable" ? 0 : 1;
  } finally {
    await closeMcpSessions();
  }
}
