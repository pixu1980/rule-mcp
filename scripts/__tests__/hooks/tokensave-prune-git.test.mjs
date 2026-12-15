/**
 * @module scripts/__tests__/hooks/tokensave-prune-git
 *
 * Every rule-mcp git helper prunes stale TokenSave branch databases after it
 * reaches git. The stub binary records the call, so no real CLI is needed.
 */

import { strict as assert } from "node:assert";
import { test } from "node:test";

import { tokensaveSyncCommand } from "../../../packages/mcp/cli/commands/_tokensave-sync.js";
import { git } from "../../../packages/mcp/core/git/index.js";
import { gitOut } from "../../../packages/mcp/core/docs-numbering/_git.js";
import { syncIndex } from "../../../packages/mcp/core/tokensave/_sync.js";
import { repository } from "./_fixture.mjs";

function useStubPath(t, repo) {
  const previousPath = process.env.PATH;
  const previousCalls = process.env.TOKENSAVE_CALLS_LOG;

  process.env.PATH = repo.env.PATH;
  process.env.TOKENSAVE_CALLS_LOG = repo.env.TOKENSAVE_CALLS_LOG;

  t.after(() => {
    process.env.PATH = previousPath;

    if (previousCalls === undefined) {
      delete process.env.TOKENSAVE_CALLS_LOG;
    } else {
      process.env.TOKENSAVE_CALLS_LOG = previousCalls;
    }
  });
}

test("the shared git runner prunes branch DBs after a git call", (t) => {
  const repo = repository(t);

  useStubPath(t, repo);

  assert.equal(git(repo.dir, ["rev-parse", "--is-inside-work-tree"]), "true");
  assert.deepEqual(repo.calls(), ["branch gc"], "one prune follows the git interaction");
});

test("the docs-numbering git helper prunes too", (t) => {
  const repo = repository(t);

  useStubPath(t, repo);

  assert.equal(gitOut(repo.dir, ["rev-parse", "--is-inside-work-tree"]), "true");
  assert.deepEqual(repo.calls(), ["branch gc"], "direct git callers share the same prune");
});

test("a project without a graph runs no prune after git", (t) => {
  const repo = repository(t, { graph: false });

  useStubPath(t, repo);

  git(repo.dir, ["rev-parse", "--is-inside-work-tree"]);
  assert.deepEqual(repo.calls(), [], "no graph, no subprocess");
});

test("a failing prune never breaks the git helper", (t) => {
  const repo = repository(t);

  useStubPath(t, repo);
  process.env.PRUNE_EXIT = "1";
  t.after(() => delete process.env.PRUNE_EXIT);

  assert.equal(git(repo.dir, ["rev-parse", "--is-inside-work-tree"]), "true");
  assert.deepEqual(repo.calls(), ["branch gc"]);
});

test("the in-process sync prunes branch DBs after a successful sync", async (t) => {
  const repo = repository(t);

  useStubPath(t, repo);

  const result = await syncIndex(repo.dir, { client: async () => ({ ok: true, value: { status: "synced" } }) });

  assert.equal(result.synced, true);
  assert.deepEqual(repo.calls(), ["branch gc"], "the MCP sync is followed by one prune");
});

test("the hook launcher prunes even when the sync is refused", async (t) => {
  const repo = repository(t);

  useStubPath(t, repo);

  const code = await tokensaveSyncCommand({
    projectDir: repo.dir,
    sync: async () => ({ synced: false, reason: "sync refused" }),
    write: () => {},
  });

  assert.equal(code, 1);
  assert.deepEqual(repo.calls(), ["branch gc"]);
});
