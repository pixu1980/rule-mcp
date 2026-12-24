/**
 * @module core/agents/hooks
 *
 * Harness hooks for the two steps a prompt cannot enforce.
 *
 * A workflow rule the model has to remember is not a gate. Session analysis of a
 * real feature put a number on it: a migration applied at 19:38 was reviewed at
 * 05:23 the next morning, and by then four columns, a table and five indexes had
 * ten hours of code built on top of them. The correction cost more than the ten
 * turns that produced the schema. The migration command is the point of no
 * return, so that is where the confirmation belongs - in the harness, before the
 * command runs, not in a paragraph the model reads.
 *
 * Three PreToolUse checks:
 *
 * - migration: any migrate/push/upgrade command from the common ORMs
 * - commit: `git commit`, with the guardrail failures on the staged files
 * - structure: one confirmation per task for a structural write (ADR 121)
 *
 * "ask" and not "deny" on purpose. These are judgment calls with a human in the
 * room; a hard block on a false positive costs more than the prompt it saves.
 *
 * Stop and SessionEnd write the turn ledger and decide nothing.
 *
 * PostToolUse (`write`) reports language and guardrails without deciding.
 * SessionStart and UserPromptSubmit inject the directive; the second also starts
 * the structural task boundary.
 *
 * SessionStart carries one more thing no prompt can know - whether the session
 * was resumed. When it was, and only then, the verified handoff goes in behind
 * the directive, so `resume` starts where the last session stopped.
 *
 * @see module:cli/guard - the command the hooks invoke
 * @see module:core/directive - the text those two inject
 */

import { HOOK_MARKER } from "./_hook-commands.js";
import { hookEntries } from "./_hook-entries.js";

export { hookEntries } from "./_hook-entries.js";

export { HOOK_MARKER, isCommitCommand, isMigrationCommand, MIGRATION_PATTERNS } from "./_hook-commands.js";

/** The hook events we install into, in the order they fire. */
export const HOOK_EVENTS = ["PreToolUse", "PostToolUse", "SessionStart", "UserPromptSubmit", "PermissionRequest", "Stop", "SessionEnd"];
/** @param {object} entry @returns {boolean} */
function isOurs(entry) {
  return (entry?.hooks ?? []).some((hook) => typeof hook?.command === "string" && hook.command.includes(HOOK_MARKER));
}

/**
 * Merge our hooks into a settings object, replacing any previous version of
 * them and leaving every other hook untouched. Idempotent.
 *
 * @param {object} settings - Parsed settings.json (mutated copy is returned)
 * @param {{ command: string, args?: string[] }} launcher
 * @returns {object} the updated settings
 */
export function withHooks(settings, launcher) {
  const next = { ...settings, hooks: { ...settings?.hooks } };
  const ours = hookEntries(launcher);

  for (const event of HOOK_EVENTS) {
    const others = (next.hooks[event] ?? []).filter((entry) => !isOurs(entry));
    next.hooks[event] = [...others, ...ours[event]];
  }

  return next;
}

/**
 * Remove our hooks, and any container left empty by their removal.
 *
 * @param {object} settings
 * @returns {object}
 */
export function withoutHooks(settings) {
  const next = { ...settings, hooks: { ...settings?.hooks } };

  for (const event of HOOK_EVENTS) {
    const others = (next.hooks[event] ?? []).filter((entry) => !isOurs(entry));

    if (others.length > 0) {
      next.hooks[event] = others;
    } else {
      delete next.hooks[event];
    }
  }

  if (Object.keys(next.hooks).length === 0) {
    delete next.hooks;
  }

  return next;
}

/** @param {object} settings @returns {boolean} */
export function hasHooks(settings) {
  return HOOK_EVENTS.some((event) => (settings?.hooks?.[event] ?? []).some((entry) => isOurs(entry)));
}
