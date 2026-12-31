/** Guardrail `i18n-use-intl-number`: numbers and currencies go through explicit Intl formatting. */

import { isUiFile, withoutComments } from "./_ui.js";

const MANUAL = [
  [/\b(?:toFixed|toPrecision)\s*\(/u, "number formatted with a fixed decimal string"],
  [/\.toLocaleString\(\s*\)/u, "number locale call without locale or options"],
  [/["'`]\s*[$€£¥]\s*["'`]\s*\+|\+\s*["'`]\s*[$€£¥]\s*["'`]/u, "currency symbol concatenated with a number"],
  [/\\B\(\?=\(\\d\{3\}\)/u, "number grouping built by hand"],
];

export const i18nUseIntlNumber = {
  id: "i18n-use-intl-number",
  label: "Numbers and currencies are formatted with explicit Intl.NumberFormat",
  description: "Hand-built decimal strings, grouping separators and currency symbols assume one locale. Use Intl.NumberFormat with locale, currency and unit options explicitly.",
  check: (code, context) => {
    if (!isUiFile(context?.fileName)) {
      return { pass: true, note: "Not a UI file, skipping" };
    }

    const text = withoutComments(code);
    const detail = [];

    for (const [pattern, label] of MANUAL) {
      if (pattern.test(text)) {
        detail.push(label);
      }
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: 'Use `new Intl.NumberFormat(locale, { style: "currency", currency }).format(value)` (or `style: "unit"`).',
    };
  },
};
