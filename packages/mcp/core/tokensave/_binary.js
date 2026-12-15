/**
 * @module core/tokensave/binary
 *
 * Cross-platform executable discovery for `tokensave-mcp` and the `tokensave`
 * CLI fallback, without spawning a POSIX shell.
 */

import { accessSync, constants, statSync } from "node:fs";
import { join } from "node:path";

/** Primary standalone MCP server binary from `tokensave-dev/tokensave-mcp`. */
export const TOKENSAVE_MCP_BINARY = "tokensave-mcp";

/** Legacy CLI binary, used as a `serve` fallback and for optional `init`. */
export const TOKENSAVE_CLI_BINARY = "tokensave";

/** Default executable extensions on Windows when `PATHEXT` is unset. */
const DEFAULT_PATHEXT = ".COM;.EXE;.BAT;.CMD";

/** Candidate suffixes for an executable name on the target platform. */
function suffixesFor(name, isWin, env) {
  if (!isWin) {
    return [""];
  }

  const extensions = (env.PATHEXT || DEFAULT_PATHEXT).split(";").filter(Boolean);
  const lower = name.toLowerCase();

  return extensions.some((ext) => lower.endsWith(ext.toLowerCase())) ? ["", ...extensions] : extensions;
}

/** Whether `candidate` is an executable regular file, returning its mtime. */
function statExecutable(candidate, isWin) {
  try {
    const info = statSync(candidate);

    if (!info.isFile()) {
      return null;
    }

    if (!isWin) {
      accessSync(candidate, constants.X_OK);
    }

    return { path: candidate, mtimeMs: info.mtimeMs };
  } catch {
    return null;
  }
}

/**
 * Locate `name` on `PATH` across Linux, macOS, and Windows (`PATHEXT`).
 *
 * @param {string} name - Binary basename (e.g. `tokensave-mcp` or `tokensave`)
 * @param {{ env?: NodeJS.ProcessEnv, platform?: NodeJS.Platform }} [options]
 * @returns {{ path: string, mtimeMs: number } | null}
 */
function findExecutableEntry(name, { env = process.env, platform = process.platform } = {}) {
  const rawPath = env.PATH ?? env.Path ?? "";

  if (!rawPath) {
    return null;
  }

  const isWin = platform === "win32";
  const delimiter = isWin ? ";" : ":";
  const suffixes = suffixesFor(name, isWin, env);

  for (const dir of rawPath.split(delimiter)) {
    if (!dir) {
      continue;
    }

    for (const suffix of suffixes) {
      const hit = statExecutable(join(dir, `${name}${suffix}`), isWin);

      if (hit) {
        return hit;
      }
    }
  }

  return null;
}

/**
 * Locate `name` on `PATH`, returning its absolute path or `null`.
 *
 * @param {string} name
 * @param {{ env?: NodeJS.ProcessEnv, platform?: NodeJS.Platform }} [options]
 * @returns {string | null}
 */
export function findExecutable(name, options = {}) {
  return findExecutableEntry(name, options)?.path ?? null;
}

/**
 * Resolve the MCP stdio server command, preferring `tokensave-mcp` over `tokensave`.
 *
 * @param {{ env?: NodeJS.ProcessEnv, platform?: NodeJS.Platform }} [options]
 * @returns {{ command: string, args: string[], kind: string, mtimeMs: number } | null}
 */
export function resolveMcpServer(options = {}) {
  for (const kind of [TOKENSAVE_MCP_BINARY, TOKENSAVE_CLI_BINARY]) {
    const entry = findExecutableEntry(kind, options);

    if (entry) {
      return { command: entry.path, args: ["serve"], kind, mtimeMs: entry.mtimeMs };
    }
  }

  return null;
}
