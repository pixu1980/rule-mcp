/** @module core/agents/hook-entries - the hook entries per event, ready to merge */

import { HOOK_MARKER, shellLine } from "./_hook-commands.js";

/**
 * Our hook entries, keyed by event, ready to merge into a settings file.
 *
 * @param {{ command: string, args?: string[] }} launcher - How to invoke this CLI
 * @param {string} [platform] - defaults to `process.platform`; tests pass it instead of patching the process
 * @returns {Record<string, Array<object>>} entries per hook event
 */
export function hookEntries(launcher, platform = process.platform) {
  const invoke = (subcommand) => shellLine([launcher.command, ...(launcher.args ?? []), "guard", subcommand], platform);
  const entry = (subcommand, statusMessage, extra = {}) => ({
    ...extra,
    hooks: [
      {
        type: "command",
        command: `${invoke(subcommand)}  # ${HOOK_MARKER}`,
        timeout: 60,
        statusMessage,
      },
    ],
  });

  return {
    // One entry, not two: both checks fit in a single decision, so a Bash call
    // pays one process spawn instead of two. No `if` filter either - it would be
    // a glob per ORM for migrations, and `Bash(git commit*)` misses
    // `git -C path commit`.
    //
    // The structural gate asks once per task about a boundary change, never
    // once per file (ADR 121). Write/Edit/MultiEdit land through PostToolUse.
    PreToolUse: [
      entry("bash", "rule-mcp guard: migration and commit checks", { matcher: "Bash" }),
      entry("structure", "rule-mcp guard: structural change, once per task", { matcher: "Write|Edit|MultiEdit" }),
    ],
    // PostToolUse carries `additionalContext` and no permission decision, so a
    // language or guardrail report reaches the model and nobody else (ADR 121).
    PostToolUse: [
      entry("write", "rule-mcp guard: language and guardrails on the written file", {
        matcher: "Write|Edit|MultiEdit",
      }),
    ],
    // Full directive once per session, one line per prompt after that. Same
    // full-once-then-terse shape as the workflow reminder, for the same reason:
    // the rules have to survive turn 50 without being paid for 50 times.
    // SessionStart also injects the verified handoff when `source` is "resume".
    SessionStart: [entry("session-start", "rule-mcp: session directive, handoff on resume")],
    UserPromptSubmit: [entry("prompt-submit", "rule-mcp: prompt directive")],
    // The turn ledger (WS4): these never decide, they record that a turn started
    // and ended, which is what makes `idle` provable.
    // A permission prompt left open is a turn waiting, not a turn working
    // (WS7-T3): the event records it, and the guard answers nothing.
    PermissionRequest: [entry("permission-request", "rule-mcp: permission prompt open")],
    Stop: [entry("stop", "rule-mcp: turn ended")],
    SessionEnd: [entry("session-end", "rule-mcp: session ended")],
  };
}
