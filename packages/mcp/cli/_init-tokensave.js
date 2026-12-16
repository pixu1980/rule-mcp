/**
 * The tokensave half of `init`: create the graph over MCP (`tokensave_init`),
 * or say why not.
 *
 * A server that predates the lifecycle tools falls back to the legacy
 * `tokensave init` while such servers are still in use.
 *
 * @see module:core/tokensave/lifecycle - the MCP call and its result kinds
 * @see module:core/tokensave/legacy-cli - the temporary CLI fallback
 */

import { findExecutable } from "../core/tokensave/_bin.js";
import { callLifecycleSync } from "../core/tokensave/_lifecycle.js";
import { legacyInit } from "../core/tokensave/_legacy-cli.js";
import { probeFilesystem } from "../core/tokensave/index.js";

/**
 * The tokensave binary on the PATH, or nothing.
 *
 * @returns {string|undefined}
 */
export function findTokensave({ platform = process.platform, path = process.env.PATH ?? process.env.Path, pathExt = process.env.PATHEXT ?? process.env.PathExt } = {}) {
  return findExecutable("tokensave", { platform, path, pathExt });
}

/** The `init` report line for one `tokensave_init` answer. */
function reportOf(value) {
  return value?.status === "already_initialized" ? "existing" : "initialized";
}

/**
 * Initialize the graph, reporting `existing` for a project that already has one.
 *
 * @param {string} projectDir
 * @param {{ probe?: Function, lifecycle?: Function, tokensaveBinary?: () => (string|undefined), run?: Function }} [options]
 * @returns {string|undefined}
 */
export function initTokensave(projectDir, options = {}) {
  const probe = options.probe ?? probeFilesystem;

  if (probe(projectDir).available) {
    return "existing";
  }

  const lifecycle = options.lifecycle ?? callLifecycleSync;
  const result = lifecycle("init", {}, { projectDir });

  if (result.ok) {
    return reportOf(result.value);
  }

  if (result.unavailable) {
    return "not installed";
  }

  if (result.unsupported) {
    return legacyInit(projectDir, { binary: options.tokensaveBinary ?? findTokensave, run: options.run });
  }

  return `failed: ${result.reason.split("\n", 1)[0]}`;
}
