/**
 * @module scripts/__tests__/hooks/tokensave-sync
 *
 * The index is what every graph call answers from, and it drifts the moment a
 * commit, a merge or a rewrite moves `HEAD`. The three tracked hooks sync it,
 * and they must do that without ever costing a commit: a missing binary, an
 * absent graph, a switched-off hook and a refusing sync all end with a commit
 * that landed and nothing else said.
 *
 * The stub binary stands in for `tokensave`, so this file measures the hook's
 * decisions rather than the index.
 */

import { strict as assert } from "node:assert";
import { test } from "node:test";

import { commit, repository, runHook } from "./_fixture.mjs";

test("a commit syncs the graph to the commit it just made", (t) => {
  const repo = repository(t);

  commit(repo, "docs(x): change");

  assert.deepEqual(repo.synced(), [repo.head()], "the index is asked for the new HEAD, once");
});

test("a commit prunes tracked branch DBs after the sync", (t) => {
  const repo = repository(t);

  commit(repo, "docs(x): change");

  assert.deepEqual(repo.calls(), ["sync", "branch gc"], "sync first, then remove databases for branches git no longer has");
});

test("a chore commit syncs too, because it ends the changelog chain", (t) => {
  const repo = repository(t);

  commit(repo, "chore(changelog): refresh");

  assert.deepEqual(repo.synced(), [repo.head()], "the last commit of a chain is the one that leaves the index behind");
});

test("no graph means no subprocess and no failure", (t) => {
  const repo = repository(t, { graph: false });

  commit(repo, "docs(x): change");

  assert.deepEqual(repo.synced(), [], "a project without a graph pays nothing");
  assert.match(repo.git("log", "-1", "--format=%s"), /docs\(x\): change/u, "and the commit still lands");
});

test("a missing binary is silent and harmless", (t) => {
  const repo = repository(t, { binary: false });

  commit(repo, "docs(x): change");

  assert.deepEqual(repo.synced(), [], "nothing to record without a binary");
  assert.deepEqual(repo.calls(), [], "not even a prune is attempted without a binary");
  assert.match(repo.git("log", "-1", "--format=%s"), /docs\(x\): change/u, "the commit still lands");
});

test("a switched-off hook does not spawn anything", (t) => {
  const repo = repository(t);

  commit(repo, "docs(x): change", { RULE_MCP_HOOK_NO_SIDE_EFFECTS: "1" });

  assert.deepEqual(repo.synced(), [], "the switch exists so a test that commits adds nothing");
});

test("a refusing sync does not fail the commit", (t) => {
  const repo = repository(t);

  commit(repo, "docs(x): change", { SYNC_EXIT: "1" });

  assert.match(repo.git("log", "-1", "--format=%s"), /docs\(x\): change/u, "a stale index is a degraded read, not a failed commit");
  assert.deepEqual(repo.calls(), ["sync", "branch gc"], "the prune still runs after a refusing sync");
});

test("a failing branch gc does not fail the commit", (t) => {
  const repo = repository(t);

  commit(repo, "docs(x): change", { PRUNE_EXIT: "1" });

  assert.match(repo.git("log", "-1", "--format=%s"), /docs\(x\): change/u, "a branch prune failure never costs a commit");
  assert.deepEqual(repo.calls(), ["sync", "branch gc"], "the prune was attempted");
});

test("a merge and a rewrite sync as well", (t) => {
  for (const hook of ["post-merge", "post-rewrite"]) {
    const repo = repository(t, { hook });

    // Both hooks are post-facto: git runs them after the tree already moved.
    const head = repo.head();

    runHook(repo, hook);

    assert.deepEqual(repo.synced(), [head], `${hook} syncs the graph at the tip it was handed`);
    assert.deepEqual(repo.calls(), ["sync", "branch gc"], `${hook} prunes after the sync`);
  }
});
