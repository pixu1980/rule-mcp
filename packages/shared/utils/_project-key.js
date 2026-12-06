/** The stable key one project's per-project state files are named after. */

import { createHash } from "node:crypto";
import { resolve } from "node:path";

/**
 * One filesystem-safe key for a project directory.
 *
 * The guard hook and the MCP server never see the same session id, and both see
 * the project, so per-session state that both must read is keyed by the project.
 * Three modules needed this derivation, which is two more than the duplicate
 * block guardrail allows in one repository.
 *
 * @param {string} [cwd]
 * @returns {string} 16 hex characters
 */
export function projectKey(cwd) {
  return createHash("sha256")
    .update(resolve(cwd ?? process.cwd()))
    .digest("hex")
    .slice(0, 16);
}
