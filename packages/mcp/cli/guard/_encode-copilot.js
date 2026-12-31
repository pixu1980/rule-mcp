/** @module cli/guard/encode-copilot - Copilot CLI answers in their native shape */

/**
 * Whether this hook payload is Copilot CLI.
 *
 * A Copilot payload carries `toolArgs` or `transcriptPath`, or a camelCase
 * `sessionId` where every other host writes `session_id`.
 *
 * @param {object} [payload]
 * @returns {boolean}
 */
export function isCopilotHook(payload = {}) {
  return (
    process.env.RULE_MCP_HOOK_HOST === "copilot" ||
    payload?.toolArgs !== undefined ||
    payload?.transcriptPath !== undefined ||
    (typeof payload?.sessionId === "string" && payload?.session_id === undefined)
  );
}

/**
 * Shape a PreToolUse answer for Copilot: a deny or ask carries the documented
 * top-level fields; allow is the empty pass-through.
 *
 * @param {object} answer
 * @returns {object}
 */
export function copilotHookAnswer(answer = {}) {
  const specific = answer?.hookSpecificOutput;
  const decision = specific?.permissionDecision;

  if (!specific || !decision || decision === "allow") {
    return {};
  }

  const reason = String(specific.permissionDecisionReason ?? "").trim();

  // Copilot can deny a tool call for real, so an ask becomes a deny with the
  // reason (WS13-T4): the perimeter is enforced, never left to a model.
  const copilotDecision = decision === "ask" ? "deny" : decision;

  return { permissionDecision: copilotDecision, ...(reason !== "" && { permissionDecisionReason: reason }) };
}

/**
 * Shape one Copilot lifecycle answer: sessionStart carries top-level
 * additionalContext, agentStop keeps decision plus reason, and prompt-submit
 * answers nothing because Copilot drops command-hook output there.
 *
 * @param {string} kind
 * @param {object} answer
 * @returns {object}
 */
export function copilotLifecycleAnswer(kind, answer = {}) {
  if (kind === "stop") {
    return typeof answer?.decision === "string" ? { decision: answer.decision, ...(typeof answer.reason === "string" && { reason: answer.reason }) } : {};
  }

  if (kind === "session-start") {
    const context = answer?.hookSpecificOutput?.additionalContext;

    return typeof context === "string" && context !== "" ? { additionalContext: context } : {};
  }

  return {};
}
