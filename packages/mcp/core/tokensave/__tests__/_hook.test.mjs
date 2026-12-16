/**
 * The sync hook: the file rule-mcp installs so the graph follows the tree.
 *
 * A commit, a merge and a rewrite all move `HEAD` under an index that every
 * graph call reads. The hook is the cheap answer - a guarded, incremental
 * `tokensave sync` - and it must never make a repository unusable: no binary,
 * no graph and a refusing sync all end with exit 0 and no output.
 */
import { strict as assert } from "node:assert";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { BACKUP_SUFFIX } from "../../commit/_hook.js";
import { SYNC_EVENTS, SYNC_HOOK_GUARDS, SYNC_HOOK_MARKER, syncHookBody, writeSyncHook } from "../_hook.js";

/** A directory that borrows the shape of a hooks directory. */
function hooksDir(t) {
  const dir = mkdtempSync(join(tmpdir(), "rule-mcp-sync-hook-"));

  t.after(() => rmSync(dir, { recursive: true, force: true }));

  return dir;
}

test("the three tree-moving events are covered, and nothing else", () => {
  assert.deepEqual(SYNC_EVENTS, ["post-commit", "post-merge", "post-rewrite"], "a commit, a merge and a rewrite move HEAD");
});

test("the body guards the binary, the graph and the side-effect switch", () => {
  const body = syncHookBody("post-commit");

  assert.match(body, /^#!\/bin\/sh\n/u, "a hook runs under the shell every platform has");
  assert.ok(body.includes(SYNC_HOOK_MARKER), "the file says it is ours");
  assert.match(body, /RULE_MCP_HOOK_NO_SIDE_EFFECTS/u, "a test that commits must be able to switch it off");

  for (const guard of SYNC_HOOK_GUARDS) {
    assert.ok(body.includes(guard), `missing guard: ${guard}`);
  }

  assert.match(body, /exit 0\n$/u, "no failure mode of the sync reaches the caller");
  assert.doesNotMatch(body, /exit 1/u, "a stale index is a degraded read, not a failed commit");
});

test("the hook syncs through rule-mcp over MCP, never through the TokenSave CLI", () => {
  const body = syncHookBody("post-commit");

  assert.ok(body.includes('rule-mcp tokensave-sync --dir "$root"'), "the sync goes through tokensave_sync");
  assert.doesNotMatch(body, /^\s*tokensave sync/mu, "the CLI is not run from the hook");
  assert.doesNotMatch(body, /command -v tokensave /u, "the hook does not need the CLI on PATH");
});

test("a body an earlier rule-mcp generated is upgraded in place", (t) => {
  const dir = hooksDir(t);
  const old = syncHookBody("post-merge").replace('rule-mcp tokensave-sync --dir "$root" >/dev/null 2>&1 || true', "tokensave sync >/dev/null 2>&1 || true");

  writeFileSync(join(dir, "post-merge"), old);

  assert.equal(writeSyncHook(dir, "post-merge"), "updated", "the guards move with the release");
  assert.equal(readFileSync(join(dir, "post-merge"), "utf8"), syncHookBody("post-merge"));
  assert.equal(existsSync(join(dir, `post-merge${BACKUP_SUFFIX}`)), false, "our own old body is not kept as someone else's hook");
});

test("the body names the hook it belongs to", () => {
  assert.ok(syncHookBody("post-merge").includes("post-merge"), "a reader of the file must know which event runs it");
});

test("a hook is written once and preserved afterwards", (t) => {
  const dir = hooksDir(t);

  assert.equal(writeSyncHook(dir, "post-commit"), "installed");
  assert.equal(readFileSync(join(dir, "post-commit"), "utf8"), syncHookBody("post-commit"), "the file is the body");
  assert.equal(writeSyncHook(dir, "post-commit"), "preserved", "a second install changes nothing");
});

test("a file that already carries the marker is left alone", (t) => {
  const dir = hooksDir(t);

  writeFileSync(join(dir, "post-commit"), `#!/bin/sh\n${SYNC_HOOK_MARKER} - this repository ships its own\n`);

  assert.equal(writeSyncHook(dir, "post-commit"), "preserved", "a tracked hook with the guard block is not rewritten");
});

test("someone else's hook is kept beside ours and still runs", (t) => {
  const dir = hooksDir(t);

  writeFileSync(join(dir, "post-commit"), "#!/bin/sh\necho theirs\n");

  assert.equal(writeSyncHook(dir, "post-commit"), "integrated", "a foreign hook is integrated, never destroyed");

  const backup = join(dir, `post-commit${BACKUP_SUFFIX}`);

  assert.ok(existsSync(backup), "the displaced hook keeps a copy");
  assert.equal(readFileSync(backup, "utf8"), "#!/bin/sh\necho theirs\n", "byte for byte");
  assert.match(readFileSync(join(dir, "post-commit"), "utf8"), /if \[ -x "\$backup" \]; then/u, "the copy is chained from the end");
});
