/**
 * WS10-T3, Codex portability gate at the guard: pull, acknowledgment, crash
 * replay and loop suppression, with the Codex lifecycle output shapes.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { codexPullHarness } from "./_codex-pull.fixture.mjs";

const harness = await codexPullHarness();
const { acknowledgeItems, cleanup, readTeam, repository, run, teamWithItems } = harness;

test.after(cleanup);

test("pull and continuation reach Codex with only the documented fields", async () => {
  teamWithItems("t1", "sess-codex-1", ["itm_1", "itm_2"]);

  const prompt = await run("prompt-submit", { session_id: "sess-codex-1", cwd: repository, turn_id: "turn-1", prompt: "continue" });

  assert.deepEqual(Object.keys(prompt.hookSpecificOutput).sort(), ["additionalContext", "hookEventName"]);
  assert.equal(prompt.hookSpecificOutput.hookEventName, "UserPromptSubmit");
  assert.match(prompt.hookSpecificOutput.additionalContext, /itm_1 \(assignment\)/u);
  assert.match(prompt.hookSpecificOutput.additionalContext, /itm_2 \(assignment\)/u);
  assert.deepEqual(
    readTeam(repository, "t1").members[0].items.map((entry) => entry.state),
    ["delivered", "delivered"],
  );

  const stop = await run("stop", { session_id: "sess-codex-1", cwd: repository, turn_id: "turn-1" });

  assert.deepEqual(Object.keys(stop).sort(), ["decision", "reason"]);
  assert.equal(stop.decision, "block");
  assert.match(stop.reason, /itm_1/u);
});

test("an acknowledged item is not injected again and the turn is not continued", async () => {
  const acknowledged = acknowledgeItems({ repository, teamId: "t1", caller: "sess-codex-1", ids: ["itm_1", "itm_2"] });

  assert.equal(acknowledged.ok, true);

  const prompt = await run("prompt-submit", { session_id: "sess-codex-1", cwd: repository, turn_id: "turn-2", prompt: "continue" });

  assert.doesNotMatch(prompt.hookSpecificOutput.additionalContext, /itm_1/u);
  assert.deepEqual(await run("stop", { session_id: "sess-codex-1", cwd: repository, turn_id: "turn-2" }), {});
});

test("a crash before acknowledgment replays the same item id and the ack stays idempotent", async () => {
  teamWithItems("t2", "sess-codex-2", ["itm_crash"]);

  const first = await run("prompt-submit", { session_id: "sess-codex-2", cwd: repository, turn_id: "turn-a", prompt: "start" });

  assert.match(first.hookSpecificOutput.additionalContext, /itm_crash/u);

  const second = await run("prompt-submit", { session_id: "sess-codex-2", cwd: repository, turn_id: "turn-b", prompt: "again" });

  assert.doesNotMatch(second.hookSpecificOutput.additionalContext, /itm_crash/u, "the injected item is not repeated in the context");

  const stop = await run("stop", { session_id: "sess-codex-2", cwd: repository, turn_id: "turn-b" });

  assert.equal(stop.decision, "block", "the agenda still names the same id after a crash");
  assert.match(stop.reason, /itm_crash/u);

  assert.equal(acknowledgeItems({ repository, teamId: "t2", caller: "sess-codex-2", ids: ["itm_crash"] }).ok, true);
  assert.equal(
    acknowledgeItems({ repository, teamId: "t2", caller: "sess-codex-2", ids: ["itm_crash"] }).ok,
    true,
    "a second acknowledgment of the same id is a no-op, not a second protected action",
  );
  assert.equal(readTeam(repository, "t2").members[0].items[0].state, "acknowledged");
});
