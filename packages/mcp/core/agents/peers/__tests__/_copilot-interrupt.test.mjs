/** WS13-T5/T6: Copilot delivery is pull-only and the only stop call is ACP session/cancel for a started worker. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

const { createCopilotAdapter } = await import("../_copilot.js");

test("the Copilot adapter reports deliver unsupported and names the pull-only reason", () => {
  const adapter = createCopilotAdapter();
  const deliver = adapter.capabilities().deliver;

  assert.equal(deliver.executor, "unsupported");
  assert.match(deliver.reason, /pull-only/u, "the reason names pull-only delivery");

  const delivery = adapter.deliver({ sessionId: "11111111-2222-4333-8444-555555555555" }, { text: "read itm_1" });

  assert.equal(delivery.executor, "unsupported");
  assert.match(delivery.reason, /pull-only/u);
});

test("the only stop call is ACP session/cancel, and only for a worker the lead started", async () => {
  const calls = [];
  const client = {
    initialize: () => calls.push("initialize"),
    newSession: () => calls.push("newSession"),
    prompt: () => calls.push("prompt"),
    cancel: (options) => {
      calls.push(["cancel", options]);

      return Promise.resolve({ result: {} });
    },
  };

  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const team = await import("../../../team/index.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-copilot-cancel-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  try {
    const repository = join(home, "repo");
    const uuid = "11111111-2222-4333-8444-555555555555";

    team.createTeam({
      repository,
      id: "t-cancel",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "copilot-worker", role: "backend", host: "copilot", runtime: "local", isolation: "worktree" }],
    });

    const started = (id) => team.readTeam(repository, "t-cancel").members.some((member) => member.host === "copilot" && member.sessionId === id);
    const adapter = createCopilotAdapter();

    const reserved = adapter.interrupt({ sessionId: uuid }, { client, started });

    assert.equal(reserved.executor, "unsupported", "a reserved member that is not bound is not cancelled");
    assert.match(reserved.reason, new RegExp(uuid, "u"), "the refusal names the session");
    assert.deepEqual(calls, [], "nothing is called for a member the lead did not start");

    team.bindMember({ repository, teamId: "t-cancel", name: "copilot-worker", host: "copilot", runtime: "local", sessionId: uuid });

    const cancelled = adapter.interrupt({ sessionId: uuid }, { client, started });

    assert.equal(cancelled.executor, "server");
    await cancelled.run();
    assert.deepEqual(calls, [["cancel", { sessionId: uuid }]], "the only call is session/cancel, naming the one session the lead started");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

test("a Copilot interrupt with no ACP client, or no session id, is unsupported", () => {
  const adapter = createCopilotAdapter();

  assert.equal(adapter.interrupt({ sessionId: "11111111-2222-4333-8444-555555555555" }, {}).executor, "unsupported", "no client, no cancel");
  assert.equal(adapter.interrupt({}, { client: { cancel: () => Promise.resolve({}) }, started: () => true }).executor, "unsupported", "no session id, no cancel");
});
