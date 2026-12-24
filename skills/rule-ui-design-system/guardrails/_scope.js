/** Shared file-scope and escape-hatch helpers for the design-system guardrails. */

/** Whether the file is under a `src/` directory, or matches an extra rule path. */
export function inSource(context, extra) {
  const name = String(context?.fileName ?? "");

  return /(?:^|\/)src\//u.test(name) || (extra ? extra(name) : false);
}

/** Whether the file carries a reasoned `rule-mcp-allow: <id> -- <reason>` comment. */
export function isAllowed(code, id) {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  const pattern = new RegExp(`(?:/\\*|//)\\s*rule-mcp-allow:\\s*${escaped}\\s*--\\s*\\S[^*\\n]*`, "u");

  return pattern.test(String(code));
}

/**
 * The shared guard: outside the file scope or with a valid escape hatch the rule
 * passes with a note; otherwise the caller runs its check.
 */
export function guard(code, context, id, extra) {
  if (!inSource(context, extra)) {
    return { pass: true, note: "Outside src/, skipping" };
  }

  if (isAllowed(code, id)) {
    return { pass: true, note: "Allowed by rule-mcp-allow" };
  }

  return null;
}
