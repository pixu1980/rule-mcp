/**
 * @module core/tokensave/prune
 *
 * Remove TokenSave databases for branches git no longer has.
 *
 * A graph keeps one database per tracked branch. Deleting a branch in git
 * leaves its database behind, so the store grows with history nobody can read.
 * `tokensave branch gc` removes those orphans. It runs after every sync and
 * every rule-mcp git interaction, and every failure is silent: a missing
 * binary, an absent graph or a refusing gc must never break a commit or a
 * tool call.
 */

import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

import { tokensaveCommand } from "./_bin.js";
import { probeFilesystem } from "./_probe.js";

/** Default wall clock for one branch gc. */
export const DEFAULT_PRUNE_TIMEOUT_MS = 30_000;

/**
 * Prune branch databases that git no longer tracks.
 *
 * @param {string} [projectDir]
 * @param {{ probe?: Function, exec?: Function, timeoutMs?: number, find?: Function, platform?: string, env?: NodeJS.ProcessEnv }} [options]
 * @returns {{ pruned: boolean, reason?: string, prunedAt?: number }}
 */
export function pruneBranches(
  projectDir = process.cwd(),
  { probe = probeFilesystem, exec = execFileSync, timeoutMs = DEFAULT_PRUNE_TIMEOUT_MS, find, platform, env = process.env } = {},
) {
  if (env.RULE_MCP_NO_TOKENSAVE === "1" || env.RULE_MCP_HOOK_NO_SIDE_EFFECTS === "1" || !probe(projectDir).available) {
    return { pruned: false, reason: "unavailable" };
  }

  const root = resolve(projectDir);
  const command = tokensaveCommand(["branch", "gc"], { env, find, platform });

  try {
    exec(command.file, command.args, {
      cwd: root,
      timeout: timeoutMs,
      stdio: "ignore",
      ...(command.shell && { shell: true }),
    });

    return { pruned: true, prunedAt: Date.now() };
  } catch (error) {
    const reason = String(error?.message ?? error).split("\n", 1)[0];

    return { pruned: false, reason };
  }
}

/** Alias that spells the TokenSave name out for callers that prefer it. */
export const pruneTokensaveBranches = pruneBranches;
