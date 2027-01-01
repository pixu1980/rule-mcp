/**
 * Branch pruning: the adapter's cleanup after git moves head or a branch.
 *
 * It runs `tokensave branch gc` only when a graph exists, swallows every
 * failure like the hook does, and honors both opt-out switches.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { DEFAULT_PRUNE_TIMEOUT_MS, pruneBranches } from "../_prune.js";

const available = () => ({ available: true });
const absent = () => ({ available: false });

test("no graph means no spawn and no failure", () => {
  let called = false;
  const result = pruneBranches("/tmp/x", { probe: absent, exec: () => (called = true) });

  assert.equal(called, false, "a project without a graph pays nothing");
  assert.equal(result.pruned, false);
  assert.equal(result.reason, "unavailable");
});

test("a graph prunes stale branch DBs with the CLI", () => {
  const calls = [];
  const result = pruneBranches("/tmp/x", {
    probe: available,
    exec: (file, args, options) => calls.push({ file, args, options }),
  });

  assert.equal(result.pruned, true);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].args, ["branch", "gc"], "the branch gc subcommand");
  assert.equal(calls[0].options.cwd, "/tmp/x");
  assert.equal(calls[0].options.timeout, DEFAULT_PRUNE_TIMEOUT_MS);
  assert.equal(calls[0].options.stdio, "ignore");
});

test("a failing prune is reported, never thrown", () => {
  const result = pruneBranches("/tmp/x", {
    probe: available,
    exec: () => {
      throw Object.assign(new Error("exited"), { stderr: "database locked" });
    },
  });

  assert.equal(result.pruned, false);
  assert.match(result.reason, /exited|database locked/);
});

test("the env switches disable the prune entirely", () => {
  for (const key of ["RULE_MCP_NO_TOKENSAVE", "RULE_MCP_HOOK_NO_SIDE_EFFECTS"]) {
    const previous = process.env[key];
    process.env[key] = "1";

    try {
      const result = pruneBranches("/tmp/x", {
        probe: available,
        exec: () => {
          throw new Error("must not run");
        },
      });

      assert.equal(result.pruned, false, key);
    } finally {
      if (previous === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous;
      }
    }
  }
});
