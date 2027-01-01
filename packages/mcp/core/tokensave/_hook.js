/**
 * @module core/tokensave/hook
 *
 * The sync hook: the file that puts the code graph back on `HEAD`.
 *
 * Three git events move the tree under an index that every graph call reads: a
 * commit, a merge and a rewrite. TokenSave installs its own hooks for the
 * terminal it was started from; a merge driver, a rebase, an amend and a commit
 * made by another tool are invisible to it, and a stale index is silent - the
 * answers still look like answers.
 *
 * The hook is shell on purpose: it reads `HEAD` from the repository, needs no
 * node and no rule-mcp install, and the whole sync is one incremental command
 * (about 300 ms on this repository). A missing binary, an absent graph and a
 * refusing sync all end at exit 0, because a degraded read must never become a
 * failed commit.
 *
 * @see module:core/tokensave/sync - the in-process half, and its five-minute cap
 */

import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { BACKUP_SUFFIX } from "../commit/_hook.js";

/** The marker every sync hook carries, generated or tracked. */
export const SYNC_HOOK_MARKER = "# rule-mcp:tokensave-sync";

/** The events that move the tree under the index. */
export const SYNC_EVENTS = ["post-commit", "post-merge", "post-rewrite"];

/**
 * The lines every sync hook carries, in the order it carries them.
 *
 * The tracked hooks in `.githooks/` and the generated body share them verbatim,
 * so a divergence between what this repository runs and what it installs is a
 * test failure rather than a discovery.
 */
export const SYNC_HOOK_GUARDS = [
  '[ -d "$root/.tokensave" ] || return 0',
  "command -v tokensave >/dev/null 2>&1 || return 0",
  "tokensave sync >/dev/null 2>&1 || true",
  "tokensave branch gc >/dev/null 2>&1 || true",
];

/**
 * The shell body of one sync hook.
 *
 * @param {string} name "post-commit", "post-merge" or "post-rewrite"
 * @returns {string}
 */
export function syncHookBody(name) {
  return [
    "#!/bin/sh",
    `${SYNC_HOOK_MARKER} - keep the code graph on the commit that just landed.`,
    "#",
    "# The index answers every graph-shaped question, so a tree that moved under",
    "# it makes the next answer describe code that no longer exists. One",
    "# incremental sync is about 300 ms here, and nothing in this file may cost a",
    "# commit: no binary, no graph and a refusing sync all end at exit 0.",
    "#",
    "# RULE_MCP_HOOK_NO_SIDE_EFFECTS=1 skips it, so a test that commits spawns",
    "# nothing of its own.",
    `# Installed for: ${name}.`,
    'dir="$(dirname "$0")"',
    `backup="$dir/${name}${BACKUP_SUFFIX}"`,
    'root="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0',
    '[ "${RULE_MCP_HOOK_NO_SIDE_EFFECTS:-}" = "1" ] && exit 0',
    '[ -n "$root" ] || exit 0',
    'cd "$root" || exit 0',
    "tokensave_sync() {",
    ...SYNC_HOOK_GUARDS.map((guard) => `  ${guard}`),
    "}",
    "tokensave_sync",
    'if [ -x "$backup" ]; then',
    '  exec "$backup" "$@"',
    "fi",
    "exit 0",
    "",
  ].join("\n");
}

/**
 * Write one sync hook, or leave it alone when it is already current.
 *
 * A file that carries the marker is preserved even when its body differs: that
 * is a repository shipping its own hook - this one does, because its tracked
 * `post-commit` also refreshes the changelog - and rewriting it would silently
 * drop what the file does on top of the sync.
 *
 * @param {string} hooksDir
 * @param {string} name
 * @returns {"installed"|"integrated"|"preserved"}
 */
export function writeSyncHook(hooksDir, name) {
  mkdirSync(hooksDir, { recursive: true });

  const path = join(hooksDir, name);
  const body = syncHookBody(name);
  const current = existsSync(path) ? readFileSync(path, "utf8") : null;

  if (current === body) {
    return "preserved";
  }

  if (current !== null && current.includes(SYNC_HOOK_MARKER)) {
    return "preserved";
  }

  if (current !== null) {
    const backup = join(hooksDir, `${name}${BACKUP_SUFFIX}`);

    writeFileSync(backup, current);
    chmodSync(backup, 0o755);
    writeFileSync(path, body);
    chmodSync(path, 0o755);

    return "integrated";
  }

  writeFileSync(path, body);
  chmodSync(path, 0o755);

  return "installed";
}
