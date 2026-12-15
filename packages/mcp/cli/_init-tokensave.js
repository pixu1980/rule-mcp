/** The tokensave half of `init`: verify an existing graph, or create one when the CLI is installed. */

import { execFileSync } from "node:child_process";

import { findExecutable, probeFilesystem, TOKENSAVE_CLI_BINARY, TOKENSAVE_MCP_BINARY } from "../core/tokensave/index.js";

/** Why a command failed, as one line. */
const reasonOf = (error) => String(error?.stderr ?? error?.message ?? error);

/**
 * The optional `tokensave` CLI binary on `PATH` (cross-platform), or `undefined`.
 *
 * @returns {string|undefined}
 */
export function findTokensave() {
  return findExecutable(TOKENSAVE_CLI_BINARY) ?? undefined;
}

/**
 * The standalone `tokensave-mcp` server binary on `PATH`, or `undefined`.
 *
 * @returns {string|undefined}
 */
export function findTokensaveMcp() {
  return findExecutable(TOKENSAVE_MCP_BINARY) ?? undefined;
}

/**
 * Prepare or verify the graph for `projectDir`.
 *
 * An existing `.tokensave/tokensave.db` reports `existing` immediately even
 * when only `tokensave-mcp` (and not the full `tokensave` CLI) is installed.
 * Creating a brand-new index uses `tokensave init` when the CLI is available.
 *
 * @param {string} projectDir
 * @param {object} [options]
 * @returns {string|undefined}
 */
export function initTokensave(projectDir, options = {}) {
  const probe = options.probe ?? probeFilesystem;

  if (probe(projectDir).available) {
    return "existing";
  }

  const binary = (options.tokensaveBinary ?? findTokensave)();

  if (!binary) {
    const mcp = (options.mcpBinary ?? (options.tokensaveBinary ? () => {} : findTokensaveMcp))();

    return mcp ? "tokensave-mcp installed (no index)" : "not installed";
  }

  const run = options.run ?? ((command, args, runOptions) => execFileSync(command, args, { ...runOptions, stdio: "ignore" }));

  try {
    run(binary, ["init"], { cwd: projectDir });

    return "initialized";
  } catch (error) {
    const reason = reasonOf(error);

    return /already initiali[sz]ed/i.test(reason) ? "existing" : `failed: ${reason.split("\n", 1)[0]}`;
  }
}
