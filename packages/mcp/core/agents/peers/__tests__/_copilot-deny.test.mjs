/** WS13-T4: Copilot preToolUse deny, permissionRequest pass-through and no trust flags in a spawn plan. */
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { test } from "node:test";

async function copilotTeam(ids, { step = "WS13-T3", prefixes = [] } = {}) {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const team = await import("../../../team/index.js");
  const { assignStep } = await import("../../../../tools/team/_assign.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-copilot-ws13t3-"));

  process.env.RULE_MCP_HOME = home;
  const repository = join(home, "repo");
  const uuid = "11111111-2222-4333-8444-555555555555";

  team.createTeam({
    repository,
    id: "t-copilot",
    lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
    members: [{ name: "copilot-worker", role: "backend", host: "copilot", runtime: "local", isolation: "worktree" }],
  });
  team.bindMember({ repository, teamId: "t-copilot", name: "copilot-worker", host: "copilot", runtime: "local", sessionId: uuid });
  assignStep({ repository, teamId: "t-copilot", caller: "pi-lead-1", member: "copilot-worker", plan: "_intercom-team.md", step, prefixes });

  const record = team.readTeam(repository, "t-copilot");
  team.writeTeam(repository, {
    ...record,
    members: record.members.map((member) => ({
      ...member,
      items: ids.map((id) => team.item({ id, kind: "assignment", text: `read ${id}`, plan: "_intercom-team.md", step })),
    })),
  });

  return { home, repository, uuid, team };
}

test("a Copilot preToolUse write outside the member prefixes is denied with the member and prefix named", async () => {
  const { rmSync } = await import("node:fs");
  const previous = process.env.RULE_MCP_HOME;
  const { runGuard } = await import("../../../../cli/guard/index.js");
  const { home, repository, uuid, team } = await copilotTeam([], { step: "WS13-T4", prefixes: ["src/api/"] });

  const run = async (kind, payload) => {
    let out = "";

    await runGuard(kind, { payload, write: (text) => (out += text) });

    return JSON.parse(out);
  };

  try {
    const outside = await run("structure", { sessionId: uuid, cwd: repository, toolName: "Write", toolArgs: { path: join(repository, "README.md") } });

    assert.equal(outside.permissionDecision, "deny", "Copilot answers a deny, not an ask");
    assert.match(outside.permissionDecisionReason, /copilot-worker/u, "the reason names the member");
    assert.match(outside.permissionDecisionReason, /src\/api\//u, "and the prefix");
    assert.equal("hookSpecificOutput" in outside, false, "in the native top-level shape");

    const inside = await run("structure", { sessionId: uuid, cwd: repository, toolName: "Write", toolArgs: { path: join(repository, "src/api/users.js") } });

    assert.deepEqual(inside, {}, "a write inside the prefixes answers pass-through");

    assert.equal(team.readTeam(repository, "t-copilot").id, "t-copilot");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

test("a Copilot permissionRequest event has no hook installed and the guard answers pass-through", async () => {
  const { copilotHooks } = await import("../../../../cli/install/_hook-writers-json.js");

  assert.equal("permissionRequest" in copilotHooks({ command: "rule-mcp" }).hooks, false, "the installed Copilot hook set keeps the three documented events");

  const { isCopilotHook } = await import("../../../../cli/guard/_encode.js");

  assert.equal(isCopilotHook({ sessionId: "11111111-2222-4333-8444-555555555555", permissionRequest: { toolName: "bash" } }), true);
});

test("no Copilot spawn plan ever emits --allow-all, --yolo or --trust-folder", async () => {
  const { spawnPlan } = await import("../../../team/_spawn.js");
  const uuid = "11111111-2222-4333-8444-555555555555";
  const plans = [
    spawnPlan({ member: { name: "copilot-worker", role: "backend", host: "copilot", isolation: "worktree", session: uuid, model: "gpt-5" }, teamId: "t1" }),
    spawnPlan({ member: { name: "copilot-worker", role: "backend", host: "copilot", isolation: "worktree", session: uuid, auto: false }, teamId: "t1" }),
  ];

  for (const plan of plans) {
    assert.equal(plan.ok, true);

    for (const flag of ["--allow-all", "--yolo", "--trust-folder"]) {
      assert.equal(plan.args.includes(flag), false, `${flag} is never emitted`);
    }
  }

  for (const flag of ["--allow-all", "--yolo", "--trust-folder"]) {
    assert.equal(
      spawnPlan({ member: { name: "copilot-worker", role: "backend", host: "copilot", isolation: "worktree", session: uuid }, teamId: "t1", extraFlags: [flag] }).ok,
      false,
    );
  }
});
