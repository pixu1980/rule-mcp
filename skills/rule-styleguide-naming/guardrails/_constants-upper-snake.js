/** Guardrail `naming-constants-upper-snake`: module-level literal constants use UPPER_SNAKE_CASE. */

import { braceDepths, isNamingSource, maskSource } from "./_naming.js";

const DECL = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*(?:[-+]?(?:\d[\d_]*(?:\.\d+)?)(?:n)?|true|false)\b/gu;
const UPPER_SNAKE = /^[A-Z][A-Z0-9_]*$/u;

export const namingConstantsUpperSnake = {
  id: "naming-constants-upper-snake",
  label: "Module-level constants use UPPER_SNAKE_CASE",
  description: "A module-level literal constant is UPPER_SNAKE_CASE, such as MAX_RETRIES. Local const bindings stay lowerCamelCase as variables.",
  check: (code, context) => {
    if (!isNamingSource(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const masked = maskSource(code);
    const depths = braceDepths(masked);
    const detail = [];

    for (const match of masked.matchAll(DECL)) {
      if (depths[match.index] !== 0) {
        continue;
      }

      const name = match[1];

      if (!UPPER_SNAKE.test(name)) {
        detail.push(`module-level constant "${name}" is not UPPER_SNAKE_CASE`);
      }
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Use UPPER_SNAKE_CASE for module-level literal constants, for example MAX_RETRIES = 3.",
    };
  },
};
