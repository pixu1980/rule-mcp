/** Copilot spawn argv: --prompt, roster session id and the refused trust flags. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { spawnPlan } from "../_spawn.js";

const row = (overrides = {}) => ({ name: "backend-a", role: "backend", host: "claude", isolation: "worktree", sessionId: null, ...overrides });

test("a copilot worker gets its own argv and refuses the trust flags", () => {
  const uuid = "11111111-2222-4333-8444-555555555555";
  const member = row({ host: "copilot", isolation: "worktree", session: uuid });
  const plan = spawnPlan({ member, teamId: "t1" });

  assert.equal(plan.ok, true);
  assert.equal(plan.command, "copilot");
  assert.equal(plan.args[0], "--prompt", "Copilot's non-interactive entry is --prompt");
  assert.equal(plan.args[1], plan.bootstrap);
  assert.equal(plan.args[plan.args.indexOf("--session-id") + 1], uuid);
  assert.equal(plan.args[plan.args.indexOf("--name") + 1], "backend-a");

  for (const flag of ["--permission-mode", "--settings", "--bg", "--worktree"]) {
    assert.equal(plan.args.includes(flag), false, `no Claude flag ${flag}`);
  }

  for (const flag of ["--trust-folder", "--allow-all", "--yolo"]) {
    const refused = spawnPlan({ member, teamId: "t1", extraFlags: [flag] });

    assert.equal(refused.ok, false, `${flag} is refused in the same call`);
    assert.equal(refused.reasons.join(" ").includes(flag), true, "the refusal names the flag");
  }
});
