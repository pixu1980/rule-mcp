/** WS11 claim, delivery and crash replay: msg_ ids, queue with resume false, acknowledged items, pending nudge. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { createOpencodeAdapter } from "../_opencode.js";
import { createOpencodeApi } from "../_opencode-api.js";
import { fakeRuntime } from "./_opencode.fixture.mjs";

test("a claim keeps the caller-chosen id and the runtime reports the session's own directory", async () => {
  const runtime = await fakeRuntime();
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    const claimed = await adapter.claim({ id: "ses_ws11t1", title: "opencode-worker", projectDir: "/projects/claim", role: "backend", peer: "lead" });

    assert.equal(claimed.ok, true);
    assert.equal(claimed.created, true);
    assert.equal(claimed.sessionId, "ses_ws11t1", "the caller chooses the id before the worker starts");
    assert.equal(claimed.claim.projectDir, "/projects/claim");

    const found = await adapter.discover({ name: "opencode-worker", projectDir: "/projects/claim" });

    assert.equal(found.status, "found");
    assert.equal(found.session.projectDir, "/projects/claim", "location.directory is the session's own project");
  } finally {
    await runtime.close();
  }
});

test("a delivered prompt carries the due item text with queue, resume false and the msg_ id, and the capabilities name delivery", async () => {
  const { injectionFor, item } = await import("../../../team/index.js");
  const runtime = await fakeRuntime();
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    const due = item({ id: "itm_0001", kind: "assignment", text: "read WS11-T2" });
    const sent = await adapter.deliver({ sessionId: "ses_parent" }, { id: due.id, text: injectionFor([due]) }).run();
    const stored = runtime.state.prompts.get("msg_itm_0001");

    assert.equal(sent.status, 200);
    assert.equal(stored.id, "msg_itm_0001");
    assert.equal(stored.delivery, "queue");
    assert.equal(stored.resume, false);
    assert.match(stored.text, /itm_0001 \(assignment\): read WS11-T2/u);

    const rows = adapter.capabilities();

    assert.equal(rows.deliver.executor, "server");
    assert.equal(rows.wake.executor, "unsupported");
  } finally {
    await runtime.close();
  }
});

test("a crashed delivery with the same item id replays without creating a second message", async () => {
  const runtime = await fakeRuntime();
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    const first = await adapter.deliver({ sessionId: "ses_parent" }, { id: "itm_crash", text: "read the ledger" }).run();
    const second = await adapter.deliver({ sessionId: "ses_parent" }, { id: "itm_crash", text: "read the ledger" }).run();
    const stored = runtime.state.posts.filter((post) => post.body?.id === "msg_itm_crash");

    assert.equal(first.status, 200);
    assert.equal([200, 409].includes(second.status), true, "the replay is either answered or refused, never a second message");
    assert.equal(stored.length, 2, "the same msg_ id was sent twice");
    assert.equal(runtime.state.prompts.size, 1, "the runtime keeps one message for that id");
  } finally {
    await runtime.close();
  }
});

test("acknowledged items are not injected again, the stop continuation honours the loop guard, and an idle worker stays pending", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const team = await import("../../../team/index.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-opencode-pull-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  const runtime = await fakeRuntime();
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    const repository = join(home, "repo");

    team.createTeam({
      repository,
      id: "t-open",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "opencode-worker", role: "backend", host: "opencode", runtime: "local", isolation: "worktree" }],
    });
    team.bindMember({ repository, teamId: "t-open", name: "opencode-worker", host: "opencode", runtime: "local", sessionId: "ses_parent" });

    const record = team.readTeam(repository, "t-open");
    team.writeTeam(repository, {
      ...record,
      members: record.members.map((member) => ({ ...member, items: [team.item({ id: "itm_op", kind: "assignment", text: "read WS11-T2" })] })),
    });

    const queued = await adapter.deliver({ sessionId: "ses_parent" }, { id: "itm_op", text: "intercom item itm_op is ready; read the ledger" }).run();

    assert.equal(queued.status, 200);
    assert.equal(team.readTeam(repository, "t-open").members[0].items[0].state, "pending", "a queued nudge is not a pull");

    const injected = team.pullContext({ repository, sessionId: "ses_parent" });

    assert.match(injected, /itm_op \(assignment\): read WS11-T2/u);
    assert.equal(team.pullContext({ repository, sessionId: "ses_parent" }), "", "an injected item is not injected again");

    assert.equal(team.acknowledgeItems({ repository, teamId: "t-open", caller: "ses_parent", ids: ["itm_op"] }).ok, true);
    assert.equal(team.pullContext({ repository, sessionId: "ses_parent" }), "", "an acknowledged item is not injected again");

    team.writeTeam(repository, {
      ...team.readTeam(repository, "t-open"),
      members: team.readTeam(repository, "t-open").members.map((member) => ({ ...member, items: [team.item({ id: "itm_loop", kind: "note", text: "still owed" })] })),
    });

    assert.equal(team.pullContinuation({ repository, sessionId: "ses_parent" }).decision, "block");
    assert.equal(team.pullContinuation({ repository, sessionId: "ses_parent", stopHookActive: true }), null, "the loop guard answers pass-through");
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
