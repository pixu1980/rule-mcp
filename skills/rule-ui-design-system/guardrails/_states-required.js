/** Guardrail `ui-states-required`: interactive controls cover disabled, loading and error states. */
import { guard } from "./_scope.js";

const ID = "ui-states-required";
const INTERACTIVE = /<\s*(?:button|input|select|textarea)\b/iu;
const DISABLED = /\bdisabled\b|aria-disabled/iu;
const LOADING = /aria-busy|\bloading\b|data-state\s*=\s*["']loading["']/iu;
const ERROR = /aria-invalid|role\s*=\s*["']alert["']|data-state\s*=\s*["']error["']|\berror\b/iu;

export const uiStatesRequired = {
  id: ID,
  label: "Interactive controls cover disabled, loading and error states",
  description: "A file under src/ with an interactive control must handle the disabled, loading and error states. The state matrix documents the attribute and ARIA form of each.",
  check: (code, context) => {
    const skip = guard(code, context, ID);

    if (skip) {
      return skip;
    }

    const body = String(code);

    if (!INTERACTIVE.test(body)) {
      return { pass: true, note: "No interactive control, skipping" };
    }

    const missing = [];

    if (!DISABLED.test(body)) {
      missing.push("disabled state");
    }

    if (!LOADING.test(body)) {
      missing.push("loading state");
    }

    if (!ERROR.test(body)) {
      missing.push("error state");
    }

    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing,
      suggestion: "Add the missing states with semantic attributes (disabled, aria-busy, aria-invalid) or a reasoned rule-mcp-allow: ui-states-required comment.",
    };
  },
};
