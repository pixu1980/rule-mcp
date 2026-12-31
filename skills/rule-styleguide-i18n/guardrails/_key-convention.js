/** Guardrail `i18n-key-convention`: translation keys are semantic and namespaced. */

import { isUiFile, withoutComments } from "./_ui.js";

const KEY_PATTERNS = [/\b(?:\$?t|translate|intl\.formatMessage)\s*\(\s*["'`]([^"'`]+)["'`]/gu, /\bformatMessage\s*\(\s*\{\s*id\s*:\s*["'`]([^"'`]+)["'`]/gu];
const SEMANTIC_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*)+$/u;

export const i18nKeyConvention = {
  id: "i18n-key-convention",
  label: "Translation keys are semantic and namespaced",
  description:
    "A key that repeats the English text, uses underscores or lacks a namespace is renamed whenever copy changes. Use dot-separated semantic keys such as checkout.button.submit.",
  check: (code, context) => {
    if (!isUiFile(context?.fileName)) {
      return { pass: true, note: "Not a UI file, skipping" };
    }

    const text = withoutComments(code);
    const keys = new Set();

    for (const pattern of KEY_PATTERNS) {
      for (const match of text.matchAll(pattern)) {
        keys.add(match[1]);
      }
    }

    if (keys.size === 0) {
      return { pass: true, note: "No translation calls found" };
    }

    const bad = [...keys].filter((key) => !SEMANTIC_KEY.test(key));

    if (bad.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: bad.length,
      detail: bad.map((key) => `key "${key}" is not a semantic namespaced key`),
      suggestion: "Use semantic dot-separated keys such as checkout.button.submit; never the English text.",
    };
  },
};
