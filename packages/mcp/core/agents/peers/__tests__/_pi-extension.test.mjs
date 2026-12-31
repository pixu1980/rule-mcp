/** WS12-T2: the pi extension pulls at the input event and records the event that proved the read. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("the pi extension pulls at the input event without a shell hook, and the record names that event", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { piExtension } = await import("../../../../cli/install/_hook-writers-pi.js");
  const { runGuard } = await import("../../../../cli/guard/index.js");
  const team = await import("../../../team/index.js");
  const { readTurn } = await import("../../../session/_turns.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-pi-pull-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  try {
    const source = piExtension("rule-mcp");

    assert.match(source, /pi\.on\("input"/u, "the documented pi event carries the pull");
    assert.match(source, /via: "input"/u, "the extension tells the guard which event proved the read");

    const repository = join(home, "repo");

    team.createTeam({
      repository,
      id: "t-pi",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "pi-worker", role: "backend", host: "pi", runtime: "local", isolation: "worktree" }],
    });
    team.bindMember({ repository, teamId: "t-pi", name: "pi-worker", host: "pi", runtime: "local", sessionId: "sess-pi-1" });

    const record = team.readTeam(repository, "t-pi");
    team.writeTeam(repository, {
      ...record,
      members: record.members.map((member) => ({ ...member, items: [team.item({ id: "itm_pi", kind: "assignment", text: "read WS12-T2" })] })),
    });

    let out = "";

    await runGuard("prompt-submit", {
      payload: { session_id: "sess-pi-1", cwd: repository, via: "input", text: "continue" },
      write: (text) => (out += text),
    });

    const answer = JSON.parse(out);

    assert.match(answer.hookSpecificOutput.additionalContext, /itm_pi \(assignment\): read WS12-T2/u, "the owed item arrives as context");

    const turn = readTurn(repository, "sess-pi-1");

    assert.equal(turn.source, "prompt-submit");
    assert.equal(turn.via, "input", "the record names the pi event that proved the read");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});

test("a non-member and an empty inbox pass through with the pi input event", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { runGuard } = await import("../../../../cli/guard/index.js");
  const team = await import("../../../team/index.js");
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-pi-pass-"));
  const previous = process.env.RULE_MCP_HOME;

  process.env.RULE_MCP_HOME = home;

  try {
    const repository = join(home, "repo");
    const run = async (sessionId) => {
      let out = "";

      await runGuard("prompt-submit", { payload: { session_id: sessionId, cwd: repository, via: "input", text: "hi" }, write: (text) => (out += text) });

      return JSON.parse(out).hookSpecificOutput.additionalContext ?? "";
    };

    assert.doesNotMatch(await run("sess-stranger"), /Intercom has pending items/u, "a non-member gets no ledger context");

    team.createTeam({
      repository,
      id: "t-empty",
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "pi-worker", role: "backend", host: "pi", runtime: "local", isolation: "worktree" }],
    });
    team.bindMember({ repository, teamId: "t-empty", name: "pi-worker", host: "pi", runtime: "local", sessionId: "sess-pi-empty" });

    assert.doesNotMatch(await run("sess-pi-empty"), /Intercom has pending items/u, "an empty inbox gets no ledger context");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
    rmSync(home, { recursive: true, force: true });
  }
});
