/** WS12-T3: ack ok, queued hold and reply at settle are distinct outcomes; only acknowledge or a lead tick completes an item. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

const { createPiAdapter } = await import("../_pi.js");

test("ack ok, queued hold and a reply at settle are three outcomes, and none of them is completion", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { sendOutcome } = await import("../_pi-intercom-run.js");
  const team = await import("../../../team/index.js");
  const { assignStep } = await import("../../../../tools/team/_assign.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-pi-ack-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  try {
    const repository = join(home, "repo");

    team.createTeam({
      repository,
      id: "t-ack",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "pi-worker", role: "backend", host: "pi", runtime: "local", isolation: "worktree" }],
    });
    team.bindMember({ repository, teamId: "t-ack", name: "pi-worker", host: "pi", runtime: "local", sessionId: "sess-pi-ack" });
    assignStep({ repository, teamId: "t-ack", caller: "pi-lead-1", member: "pi-worker", plan: "_intercom-team.md", step: "WS12-T3" });

    const record = team.readTeam(repository, "t-ack");
    team.writeTeam(repository, {
      ...record,
      members: record.members.map((member) => ({
        ...member,
        items: [team.item({ id: "itm_ack", kind: "assignment", text: "read WS12-T3", plan: "_intercom-team.md", step: "WS12-T3" })],
      })),
    });

    const deliverWith = (send) => createPiAdapter({ home, send }).deliver({ name: "pi-worker", sessionId: "sess-pi-ack" }, { id: "itm_ack", text: "read itm_ack" }).run();
    const ack = deliverWith(() => ({ accepted: true, envelopeId: "itm_ack", queued: false, reason: null }));
    const hold = deliverWith(() => ({ accepted: true, envelopeId: "itm_ack", queued: true, reason: null }));
    const reply = deliverWith(() =>
      sendOutcome({ status: 0, stdout: JSON.stringify({ ok: true, envelopeId: "itm_ack", queued: false, reply: "done reading", replyTo: "itm_ack" }) }),
    );

    assert.equal(ack.accepted, true);
    assert.equal(ack.queued, false);
    assert.equal(ack.reply, undefined, "an ack is not a reply");
    assert.equal(hold.accepted, true);
    assert.equal(hold.queued, true, "a queued hold is its own outcome");
    assert.equal(reply.accepted, true);
    assert.equal(reply.reply, "done reading", "the reply at settle is recorded separately");
    assert.equal(reply.replyTo, "itm_ack");
    assert.notDeepEqual(ack, hold);
    assert.notDeepEqual(hold, reply);
    assert.equal(team.readTeam(repository, "t-ack").members[0].items[0].state, "pending", "no delivery outcome moves the item");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

test("only an explicit acknowledge or a lead tick completes the item", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const team = await import("../../../team/index.js");
  const { assignStep } = await import("../../../../tools/team/_assign.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-pi-tick-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  try {
    const repository = join(home, "repo");

    team.createTeam({
      repository,
      id: "t-tick",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "pi-worker", role: "backend", host: "pi", runtime: "local", isolation: "worktree" }],
    });
    team.bindMember({ repository, teamId: "t-tick", name: "pi-worker", host: "pi", runtime: "local", sessionId: "sess-pi-tick" });
    assignStep({ repository, teamId: "t-tick", caller: "pi-lead-1", member: "pi-worker", plan: "_intercom-team.md", step: "WS12-T3" });

    const record = team.readTeam(repository, "t-tick");
    team.writeTeam(repository, {
      ...record,
      members: record.members.map((member) => ({
        ...member,
        items: [team.item({ id: "itm_tick", kind: "assignment", text: "read WS12-T3", plan: "_intercom-team.md", step: "WS12-T3" })],
      })),
    });

    assert.equal(team.readTeam(repository, "t-tick").members[0].items[0].state, "pending");
    assert.equal(team.acknowledgeItems({ repository, teamId: "t-tick", caller: "sess-pi-tick", ids: ["itm_tick"] }).ok, true);
    assert.equal(team.readTeam(repository, "t-tick").members[0].items[0].state, "acknowledged", "the explicit acknowledge is the only path to acknowledged");
    assert.equal(team.completeItemsFor({ repository, step: "WS12-T3" }).closed, 1);
    assert.equal(team.readTeam(repository, "t-tick").members[0].items[0].state, "completed", "the lead tick is the only path to completed");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

/** One temp home with a pi session file and, when asked, a registry record. */
