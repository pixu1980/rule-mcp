/** Copilot answers keep their native shape and leave the Claude shapes untouched. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("the guard answers the three Copilot events in their native output shape", async () => {
  const { encodeHookAnswer, encodeLifecycleAnswer } = await import("../../../../cli/guard/_encode.js");
  const startPayload = { sessionId: "11111111-2222-4333-8444-555555555555", cwd: "/repo", source: "startup" };
  const stopPayload = { sessionId: "11111111-2222-4333-8444-555555555555", transcriptPath: "/tmp/t.jsonl", stop_hook_active: false };
  const toolPayload = { sessionId: "11111111-2222-4333-8444-555555555555", toolName: "bash", toolArgs: { command: "git commit -m x" } };

  const started = encodeLifecycleAnswer("session-start", { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: "read the ledger" } }, startPayload);

  assert.deepEqual(started, { additionalContext: "read the ledger" }, "sessionStart answers additionalContext, not hookSpecificOutput");
  assert.equal("hookSpecificOutput" in started, false);

  const stopped = encodeLifecycleAnswer("stop", { decision: "block", reason: "itm_1 is owed" }, stopPayload);

  assert.deepEqual(stopped, { decision: "block", reason: "itm_1 is owed" }, "agentStop keeps the documented block and reason");
  assert.deepEqual(encodeLifecycleAnswer("stop", {}, stopPayload), {}, "an empty stop is pass-through");

  const denied = encodeHookAnswer(
    { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "outside the perimeter" } },
    toolPayload,
  );

  assert.deepEqual(denied, { permissionDecision: "deny", permissionDecisionReason: "outside the perimeter" }, "preToolUse answers the documented decision fields");
  assert.equal("hookSpecificOutput" in denied, false);
  assert.deepEqual(encodeHookAnswer({}, toolPayload), {}, "an empty answer is pass-through, which allows");
});

test("the Claude lifecycle and permission shapes stay untouched beside the Copilot ones", async () => {
  const { encodeHookAnswer, encodeLifecycleAnswer } = await import("../../../../cli/guard/_encode.js");
  const claudeStart = { session_id: "sess-claude", cwd: "/repo", source: "startup" };
  const claudeTool = { session_id: "sess-claude", tool_input: { command: "x" } };
  const context = { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: "read the ledger" } };
  const ask = { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "confirm" } };

  assert.equal(encodeLifecycleAnswer("session-start", context, claudeStart), context, "Claude keeps hookSpecificOutput");
  assert.equal(encodeHookAnswer(ask, claudeTool), ask, "Claude keeps permissionDecision inside hookSpecificOutput");
});

/** One sandboxed team with a bound Copilot member, a step and pending items. */
