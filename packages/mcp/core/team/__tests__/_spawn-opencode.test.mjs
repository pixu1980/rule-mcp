/** OpenCode spawn argv: run flags, the explicit --auto choice and Claude flag refusals. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { spawnPlan } from "../_spawn.js";

const row = (overrides = {}) => ({ name: "backend-a", role: "backend", host: "claude", isolation: "worktree", sessionId: null, ...overrides });

test("an opencode worker gets opencode run argv from the roster and no Claude flag", () => {
  const member = row({ host: "opencode", isolation: "worktree", session: "ses_ws11t3", agent: "build", worktree: "w3" });
  const plan = spawnPlan({ member, teamId: "t1" });

  assert.equal(plan.ok, true);
  assert.equal(plan.command, "opencode");
  assert.deepEqual(plan.args.slice(0, 9), ["run", "--session", "ses_ws11t3", "--title", "backend-a", "--agent", "build", "--worktree", "w3"]);
  assert.equal(plan.args.at(-1), plan.bootstrap, "the bootstrap is the positional message, pushed last");
  assert.equal(plan.args.includes("--auto"), false, "no auto approval unless the owner chose it");

  for (const flag of ["-p", "-n", "--permission-mode", "--settings", "--bg"]) {
    assert.equal(plan.args.includes(flag), false, `no Claude flag ${flag}`);
  }
});

test("opencode --auto appears only when the roster carries the explicit owner choice", () => {
  const chosen = spawnPlan({ member: row({ host: "opencode", isolation: "worktree", session: "ses_ws11t3", agent: "build", auto: true }), teamId: "t1" });
  const vague = spawnPlan({ member: row({ host: "opencode", isolation: "worktree", session: "ses_ws11t3", agent: "build", auto: "yes" }), teamId: "t1" });

  assert.equal(chosen.ok, true);
  assert.equal(chosen.args.includes("--auto"), true, "the owner-chosen auto is passed");
  assert.equal(vague.ok, true);
  assert.equal(vague.args.includes("--auto"), false, "a non-boolean value is not the owner choice");
});

test("an opencode spawn refuses the Claude flag combinations", () => {
  const permission = spawnPlan({ member: row({ host: "opencode", isolation: "worktree", session: "ses_ws11t3" }), teamId: "t1", permission: "acceptEdits" });
  const settings = spawnPlan({ member: row({ host: "opencode", isolation: "worktree", session: "ses_ws11t3" }), teamId: "t1", settings: ["/tmp/s.json"] });

  assert.equal(permission.ok, false);
  assert.match(permission.reasons.join(" "), /permission/u);
  assert.equal(settings.ok, false);
  assert.match(settings.reasons.join(" "), /settings/u);
});
