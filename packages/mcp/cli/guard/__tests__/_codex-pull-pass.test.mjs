/** WS10-T3, Codex portability gate at the guard: loop suppression and pass-through arms. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { codexPullHarness } from "./_codex-pull.fixture.mjs";

const { cleanup, repository, run, teamWithItems } = await codexPullHarness();

test.after(cleanup);

test("the loop guard answers pass-through once the turn was continued", async () => {
  teamWithItems("t3", "sess-codex-3", ["itm_loop"]);

  assert.equal((await run("stop", { session_id: "sess-codex-3", cwd: repository, turn_id: "turn-1" })).decision, "block");
  assert.deepEqual(await run("stop", { session_id: "sess-codex-3", cwd: repository, turn_id: "turn-1", stop_hook_active: true }), {});
});

test("a non-member and an empty inbox both remain pass-through", async () => {
  const stranger = await run("prompt-submit", { session_id: "sess-stranger", cwd: repository, turn_id: "turn-1", prompt: "hello" });

  assert.deepEqual(Object.keys(stranger.hookSpecificOutput).sort(), ["additionalContext", "hookEventName"]);
  assert.doesNotMatch(stranger.hookSpecificOutput.additionalContext, /Intercom has pending items/u);
  assert.deepEqual(await run("stop", { session_id: "sess-stranger", cwd: repository, turn_id: "turn-1" }), {});

  teamWithItems("t4", "sess-codex-4", []);

  const empty = await run("prompt-submit", { session_id: "sess-codex-4", cwd: repository, turn_id: "turn-2", prompt: "hello" });

  assert.doesNotMatch(empty.hookSpecificOutput.additionalContext, /Intercom has pending items/u);
  assert.deepEqual(await run("stop", { session_id: "sess-codex-4", cwd: repository, turn_id: "turn-2" }), {});
});
