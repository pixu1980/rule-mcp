/** Guardrail `naming-boolean-prefix`: boolean bindings start with is, has, should or can. */

import { isNamingSource, maskSource } from "./_naming.js";

const BOOLEAN_LITERAL = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::\s*boolean\s*)?=\s*(?:true|false)\b/gu;
const BOOLEAN_TYPED = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*:\s*boolean\b/gu;
const BOOLEAN_PREFIX = /^(?:is|has|should|can)(?:[A-Z0-9_]|$)/iu;
const BOOLEAN_LIKE = new Set(["open", "visible", "loading", "enabled", "active", "ready", "hidden", "selected", "checked", "disabled", "success", "valid", "empty"]);

export const namingBooleanPrefix = {
  id: "naming-boolean-prefix",
  label: "Boolean bindings start with is, has, should or can",
  description:
    "A boolean name reads as a question: isOpen, hasPermission, shouldRender, canEdit. A bare state name such as open, visible, loading or enabled makes the reader guess the type.",
  check: (code, context) => {
    if (!isNamingSource(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const masked = maskSource(code);
    const names = new Set();

    for (const pattern of [BOOLEAN_LITERAL, BOOLEAN_TYPED]) {
      for (const match of masked.matchAll(pattern)) {
        names.add(match[1]);
      }
    }

    const bad = [...names].filter((name) => BOOLEAN_LIKE.has(name) && !BOOLEAN_PREFIX.test(name));

    if (bad.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: bad.length,
      detail: bad.map((name) => `boolean binding "${name}" has no is/has/should/can prefix`),
      suggestion: "Prefix boolean bindings with is, has, should or can, for example isOpen.",
    };
  },
};
