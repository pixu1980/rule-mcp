/** Git reads for the handoff: safe exec, working-tree diff, recent log. */
import { existsSync } from "node:fs";
import { join } from "node:path";

import { git } from "../../core/git/index.js";

/**
 * Get git working tree diff (uncommitted changes).
 * Returns summary + list of changed files + full diff.
 */
export function getGitDiff(projectDir) {
  const gitDir = join(projectDir, ".git");

  if (!existsSync(gitDir)) {
    return { summary: "", files: [], diff: "" };
  }

  const summary = git(projectDir, ["diff", "--stat"]);
  const staged = git(projectDir, ["diff", "--cached", "--stat"]);
  const diff = git(projectDir, ["diff"]);
  const stagedDiff = git(projectDir, ["diff", "--cached"]);
  const untracked = git(projectDir, ["status", "--porcelain"]);

  // Parse file list
  const statOutput = [summary, staged].filter(Boolean).join("\n");
  const files = statOutput
    .split("\n")
    .filter((l) => l.includes("|"))
    .map((l) => l.split("|", 1)[0].trim())
    .filter(Boolean);

  return {
    summary: statOutput || "(no uncommitted changes)",
    files: [...new Set(files)],
    untracked: untracked || "",
    unstaged: diff,
    staged: stagedDiff,
  };
}

/**
 * Get recent git log (last 20 commits, one-line format).
 */
export function getGitLog(projectDir) {
  const gitDir = join(projectDir, ".git");

  if (!existsSync(gitDir)) {
    return "";
  }

  const log = git(projectDir, ["log", "--oneline", "--abbrev-commit", "--max-count=20", "--pretty=format:%h %s (%ar)"]);

  return log || "(no commits yet)";
}
