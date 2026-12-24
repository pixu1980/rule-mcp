/** Integration refusal and the Codex worker argv and startup fixture. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { spawnPlan } from "../_spawn.js";

const row = (overrides = {}) => ({ name: "backend-a", role: "backend", host: "claude", isolation: "worktree", sessionId: null, ...overrides });

test("integration is refused until one worktree branch is ready and the gates are named", async () => {
  const { integrationRefusal } = await import("../_spawn.js");
  const worker = (overrides = {}) => ({
    name: "backend-a",
    isolation: "worktree",
    worktree: "w1",
    assignment: { step: "WS6-T5", plan: "_intercom-team.md", state: "ready" },
    ...overrides,
  });
  const record = (members) => ({ members });
  const gates = ["pnpm test", "pnpm census:check"];

  assert.equal(integrationRefusal({ record: record([worker()]), member: worker(), gates }), null, "one ready worktree branch with gates may merge");
  assert.match(integrationRefusal({ record: record([worker()]), member: worker({ isolation: "shared" }), gates }), /worktree/u, "a shared-directory worker has no branch to merge");
  assert.match(integrationRefusal({ record: record([worker()]), member: worker({ worktree: null }), gates }), /worktree/u, "no worktree, no branch");
  assert.match(integrationRefusal({ record: record([worker()]), member: worker({ assignment: undefined }), gates }), /ready/u, "no assignment is nothing to integrate");
  assert.match(
    integrationRefusal({ record: record([worker()]), member: worker({ assignment: { step: "WS6-T5", state: "submitted" } }), gates }),
    /ready/u,
    "a submitted step waits for its verdict",
  );
  assert.match(
    integrationRefusal({ record: record([worker(), worker({ name: "docs-b", worktree: "w2" })]), member: worker(), gates }),
    /docs-b/u,
    "a second ready branch is refused and named, one branch at a time",
  );
  assert.match(integrationRefusal({ record: record([worker()]), member: worker(), gates: [] }), /gate/u, "no gate named, no merge");
  assert.match(integrationRefusal({ record: record([worker()]), member: worker() }), /gate/u, "the gates must be named");
});

test("a codex worker gets codex exec argv and no Claude flag", () => {
  const plan = spawnPlan({ member: row({ host: "codex", isolation: "shared" }), teamId: "t1" });

  assert.equal(plan.ok, true);
  assert.equal(plan.command, "codex");
  assert.equal(plan.args[0], "exec", "Codex non-interactive entry is the exec subcommand");
  assert.equal(plan.args.at(-1), plan.bootstrap, "the bootstrap is the positional prompt, pushed last");

  for (const flag of ["-p", "-n", "--permission-mode", "--settings", "--bg", "--worktree"]) {
    assert.equal(plan.args.includes(flag), false, `no Claude flag ${flag}`);
  }
});

test("a codex worker carries only the roster settings the native help documents", () => {
  const plan = spawnPlan({
    member: row({ host: "codex", isolation: "shared", sandbox: "workspace-write", cd: "/work/w1", model: "gpt-5-codex" }),
    teamId: "t1",
  });

  assert.equal(plan.ok, true);
  assert.deepEqual(plan.args.slice(0, 6), ["exec", "--sandbox", "workspace-write", "--cd", "/work/w1", "--model"]);
  assert.equal(plan.args[6], "gpt-5-codex");
});

test("a codex spawn refuses an undocumented flag combination and a native session id", () => {
  const unsafe = spawnPlan({ member: row({ host: "codex", isolation: "shared", sandbox: "full-auto" }), teamId: "t1" });
  const permission = spawnPlan({ member: row({ host: "codex", isolation: "shared" }), teamId: "t1", permission: "acceptEdits" });
  const settings = spawnPlan({ member: row({ host: "codex", isolation: "shared" }), teamId: "t1", settings: ["/tmp/s.json"] });
  const preset = spawnPlan({ member: row({ host: "codex", isolation: "shared", sessionId: "01a299d6-52bc-7143-abc7-767bc7ac4902" }), teamId: "t1" });

  assert.equal(unsafe.ok, false, "a sandbox mode the native help does not list is refused");
  assert.match(unsafe.reasons.join(" "), /sandbox/u);
  assert.match(permission.reasons.join(" "), /permission/u, "the Claude permission flag has no Codex equivalent in this builder");
  assert.match(settings.reasons.join(" "), /settings/u);
  assert.match(preset.reasons.join(" "), /already bound/u, "a user-selected native id is refused");
});

test("the Codex startup identity fixture pins the payload keys startupBind reads", async () => {
  const { mkdtempSync, readFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createTeam, readTeam, startupBind } = await import("../index.js");
  const fixture = JSON.parse(readFileSync(new URL("./fixtures/codex-startup-payload.json", import.meta.url), "utf8"));
  const sandbox = mkdtempSync(join(tmpdir(), "rule-mcp-codex-startup-"));
  const repository = join(sandbox, "repo");
  const previousHome = process.env.HOME;
  const previousState = process.env.RULE_MCP_HOME;

  process.env.HOME = sandbox;
  process.env.RULE_MCP_HOME = sandbox;

  try {
    createTeam({
      repository,
      id: "t-startup",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "codex-worker", role: "backend", host: "codex", runtime: "local", isolation: "worktree" }],
    });

    const bound = startupBind({ repository, host: "codex", sessionId: fixture.session_id });

    assert.equal(bound?.ok, true, "the fixture session_id is the identity startupBind binds");
    assert.equal(readTeam(repository, "t-startup").members[0].sessionId, fixture.session_id);
  } finally {
    process.env.HOME = previousHome;
    process.env.RULE_MCP_HOME = previousState;
  }
});
