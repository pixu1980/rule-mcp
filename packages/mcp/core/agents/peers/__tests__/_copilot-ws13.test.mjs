/** WS13-T3: Copilot pull at sessionStart, agentStop continuation, eight-block guard and reset. */
import { strict as assert } from "node:assert";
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

test("pull at sessionStart and continuation at agentStop use the native Copilot shapes", async () => {
  const { rmSync } = await import("node:fs");
  const previous = process.env.RULE_MCP_HOME;
  const { runGuard } = await import("../../../../cli/guard/index.js");
  const { home, repository, uuid, team } = await copilotTeam(["itm_cop_1"]);

  process.env.RULE_MCP_HOME = home;

  const run = async (kind, payload) => {
    let out = "";

    await runGuard(kind, { payload, write: (text) => (out += text) });

    return JSON.parse(out);
  };

  try {
    const started = await run("session-start", { sessionId: uuid, cwd: repository, source: "startup" });

    assert.deepEqual(Object.keys(started), ["additionalContext"], "sessionStart answers the native top-level field");
    assert.match(started.additionalContext, /itm_cop_1 \(assignment\): read itm_cop_1/u);
    assert.equal(team.readTeam(repository, "t-copilot").members[0].items[0].state, "delivered", "the injected item moves to delivered");

    const stopped = await run("stop", { sessionId: uuid, cwd: repository, transcriptPath: "/tmp/t.jsonl", stop_hook_active: false });

    assert.deepEqual(Object.keys(stopped).sort(), ["decision", "reason"]);
    assert.equal(stopped.decision, "block");
    assert.match(stopped.reason, /itm_cop_1/u);

    assert.deepEqual(await run("stop", { sessionId: uuid, cwd: repository, transcriptPath: "/tmp/t.jsonl", stop_hook_active: true }), {}, "the loop guard answers pass-through");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

test("the eight-block guard stops the ninth agentStop continuation and an acknowledgment resets it", async () => {
  const { rmSync } = await import("node:fs");
  const previous = process.env.RULE_MCP_HOME;
  const { runGuard } = await import("../../../../cli/guard/index.js");
  const { home, repository, uuid, team } = await copilotTeam(["itm_cop_loop"]);

  process.env.RULE_MCP_HOME = home;

  const stop = async () => {
    let out = "";

    await runGuard("stop", { payload: { sessionId: uuid, cwd: repository, transcriptPath: "/tmp/t.jsonl", stop_hook_active: false }, write: (text) => (out += text) });

    return JSON.parse(out);
  };

  try {
    for (let index = 1; index <= 8; index += 1) {
      assert.equal((await stop()).decision, "block", `block ${index} continues the turn`);
    }

    assert.deepEqual(await stop(), {}, "after eight blocks the next agentStop is pass-through");

    assert.equal(team.acknowledgeItems({ repository, teamId: "t-copilot", caller: uuid, ids: ["itm_cop_loop"] }).ok, true);

    const record = team.readTeam(repository, "t-copilot");
    team.writeTeam(repository, {
      ...record,
      members: record.members.map((member) => ({
        ...member,
        items: [team.item({ id: "itm_cop_after", kind: "assignment", text: "read itm_cop_after", plan: "_intercom-team.md", step: "WS13-T3" })],
      })),
    });

    assert.equal((await stop()).decision, "block", "an acknowledged item resets the counter");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});
