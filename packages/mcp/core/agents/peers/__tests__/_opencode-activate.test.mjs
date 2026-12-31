/** WS11 activation: separate steer/resume call, idle worker stays pending, no host gains a wake capability. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { createOpencodeAdapter } from "../_opencode.js";
import { createOpencodeApi } from "../_opencode-api.js";
import { fakeRuntime } from "./_opencode.fixture.mjs";

test("activation is a separate call with resume true or delivery steer, and the base delivery never asks for it", async () => {
  const runtime = await fakeRuntime();
  const api = createOpencodeApi({ baseUrl: runtime.baseUrl });
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    await adapter.deliver({ sessionId: "ses_parent" }, { id: "itm_base", text: "read the ledger" }).run();

    const base = runtime.state.prompts.get("msg_itm_base");

    assert.equal(base.delivery, "queue");
    assert.equal(base.resume, false);

    const steered = await api.prompt({ sessionId: "ses_parent", id: "msg_act_steer", text: "read now", delivery: "steer", resume: true });

    assert.equal(steered.status, 200);
    assert.deepEqual(
      { delivery: runtime.state.prompts.get("msg_act_steer").delivery, resume: runtime.state.prompts.get("msg_act_steer").resume },
      { delivery: "steer", resume: true },
    );
    assert.equal(adapter.capabilities().activate.executor, "server", "activation is its own capability row");
  } finally {
    await runtime.close();
  }
});

test("an idle OpenCode worker that never pulled keeps its item pending after an activation attempt", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const team = await import("../../../team/index.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-opencode-activate-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  const runtime = await fakeRuntime();
  const api = createOpencodeApi({ baseUrl: runtime.baseUrl });

  try {
    const repository = join(home, "repo");

    team.createTeam({
      repository,
      id: "t-act",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "opencode-worker", role: "backend", host: "opencode", runtime: "local", isolation: "worktree" }],
    });
    team.bindMember({ repository, teamId: "t-act", name: "opencode-worker", host: "opencode", runtime: "local", sessionId: "ses_parent" });

    const record = team.readTeam(repository, "t-act");
    team.writeTeam(repository, {
      ...record,
      members: record.members.map((member) => ({ ...member, items: [team.item({ id: "itm_idle", kind: "assignment", text: "read WS11-T5" })] })),
    });

    const run = await api.prompt({ sessionId: "ses_parent", id: "msg_itm_idle", text: "intercom item itm_idle is ready", delivery: "steer", resume: true });

    assert.equal(run.status, 200, "the runtime accepted the prompt");
    assert.equal(team.readTeam(repository, "t-act").members[0].items[0].state, "pending", "a queued or steered prompt is not a pull and not an acknowledgment");
  } finally {
    await runtime.close();
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

test("no host gained a wake capability: opencode, codex and copilot unsupported, pi and claude a model instruction", async () => {
  const { createPiAdapter } = await import("../_pi.js");
  const { createClaudeAdapter } = await import("../_claude.js");
  const { createCodexAdapter } = await import("../_codex.js");
  const { createCopilotAdapter } = await import("../_copilot.js");
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-wake-hosts-"));
  const runtime = await fakeRuntime();

  try {
    const rows = [
      ["opencode", createOpencodeAdapter({ baseUrl: runtime.baseUrl })],
      ["codex", createCodexAdapter({ home })],
      ["copilot", createCopilotAdapter()],
      ["pi", createPiAdapter({ home })],
      ["claude", createClaudeAdapter({ home })],
    ];

    for (const [name, adapter] of rows) {
      const wake = adapter.capabilities().wake;

      assert.notEqual(wake.executor, "server", `${name} gains no server wake`);
      assert.notEqual(wake.executor, "hook", `${name} gains no hook wake`);
      assert.equal(["model", "unsupported"].includes(wake.executor), true, `${name} wake stays a model instruction or unsupported`);
    }

    assert.equal(createOpencodeAdapter({ baseUrl: runtime.baseUrl }).capabilities().wake.executor, "unsupported");
    assert.equal(createCodexAdapter({ home }).capabilities().wake.executor, "unsupported");
    assert.equal(createCopilotAdapter().capabilities().wake.executor, "unsupported");
  } finally {
    await runtime.close();
    rmSync(home, { recursive: true, force: true });
  }
});
