/**
 * @module core/tokensave/binary
 *
 * Which TokenSave MCP server to launch: the standalone `tokensave-mcp` first,
 * then `tokensave serve` from the CLI, which hosts the same server.
 *
 * @see module:core/tokensave/bin - the PATH lookup (PATHEXT, quoted entries)
 */

import { statSync } from "node:fs";

import { findExecutable as findOnPath } from "./_bin.js";

/** Standalone MCP server binary from `tokensave-dev/tokensave-mcp`. */
export const TOKENSAVE_MCP_BINARY = "tokensave-mcp";

/** CLI binary, whose `serve` subcommand hosts the same MCP server. */
export const TOKENSAVE_CLI_BINARY = "tokensave";

/**
 * Locate `name` on `PATH`, returning its absolute path or `null`.
 *
 * @param {string} name
 * @param {{ env?: NodeJS.ProcessEnv, platform?: NodeJS.Platform }} [options]
 * @returns {string | null}
 */
export function findExecutable(name, { env = process.env, platform = process.platform } = {}) {
  return findOnPath(name, { platform, path: env.PATH ?? env.Path ?? "", pathExt: env.PATHEXT ?? env.PathExt }) ?? null;
}

/**
 * Resolve the MCP stdio server command, preferring `tokensave-mcp` over `tokensave`.
 *
 * The executable's mtime is part of the session key: a replaced binary gets its
 * own server.
 *
 * @param {{ env?: NodeJS.ProcessEnv, platform?: NodeJS.Platform }} [options]
 * @returns {{ command: string, args: string[], kind: string, mtimeMs: number } | null}
 */
export function resolveMcpServer(options = {}) {
  for (const kind of [TOKENSAVE_MCP_BINARY, TOKENSAVE_CLI_BINARY]) {
    const command = findExecutable(kind, options);

    if (command) {
      return { command, args: ["serve"], kind, mtimeMs: statSync(command).mtimeMs };
    }
  }

  return null;
}
