import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";

import { pruneBranches } from "../tokensave/_prune.js";

/** Field separator for one git log read. */
export const RECORD = "\u001F";

/** Record separator for one git log read. */
export const ENTRY = "\u001E";

/**
 * Rename similarity passed to `git log` before `--follow`.
 *
 * Distinct ADRs measured at most ~32% similar; real renames at least ~85%.
 * Git's default `-M50%` follows template copies; `-M70%` keeps those as new
 * files while still tracking genuine renames.
 */
export const RENAME_SIMILARITY = "-M70%";

/** Run git, returning trimmed stdout, or "" when it fails. */
export function gitOut(cwd, args) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  } finally {
    pruneBranches(cwd ?? process.cwd());
  }
}

/**
 * When a file entered the repository, as a unix timestamp.
 *
 * The first commit that added it, which survives merges and rebases far
 * better than the filename does. An uncommitted file falls back to its mtime,
 * which puts it last - correct, since it is the newest thing here.
 *
 * @param {string} projectDir
 * @param {string} relativePath
 * @returns {number}
 */
export function createdAt(projectDir, relativePath) {
  try {
    const out = execFileSync("git", ["log", RENAME_SIMILARITY, "--diff-filter=A", "--follow", "--format=%ct", "--", relativePath], {
      cwd: projectDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const first = out.split("\n").findLast(Boolean);

    if (first) {
      return Number(first);
    }
  } catch {
    /* not a repository, or the file was never committed */
  } finally {
    pruneBranches(projectDir);
  }

  try {
    return Math.floor(statSync(join(projectDir, relativePath)).mtimeMs / 1000);
  } catch {
    return Number.MAX_SAFE_INTEGER;
  }
}

/**
 * Who the git history says added a file.
 *
 * @param {string} projectDir
 * @param {string} relativePath
 * @returns {string} "Name <address>", or "" when git cannot answer
 */
export function addedBy(projectDir, relativePath) {
  const out = gitOut(projectDir, ["log", RENAME_SIMILARITY, "--follow", "--diff-filter=A", "--format=%an <%ae>", "--", relativePath]);

  return out.split("\n").findLast(Boolean) ?? "";
}
