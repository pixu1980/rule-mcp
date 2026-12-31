/** Guardrail `i18n-use-intl-date`: dates go through explicit Intl formatting. */

import { isUiFile, withoutComments } from "./_ui.js";

const MANUAL = [
  [/\b(?:getFullYear|getMonth|getDate|getDay|getHours|getMinutes|getSeconds)\s*\(/u, "manual date getter"],
  [/\.(?:toLocaleDateString|toLocaleTimeString)\(\s*\)/u, "locale date call without locale or timeZone arguments"],
  [/\.toISOString\(\)\s*\.(?:slice|substr|substring)\(/u, "date formatted by slicing an ISO string"],
];

export const i18nUseIntlDate = {
  id: "i18n-use-intl-date",
  label: "Dates are formatted with explicit Intl.DateTimeFormat",
  description: "A date assembled from getters or sliced strings hardcodes one locale's order, month names and timezone. Pass locale and timeZone to Intl formatting explicitly.",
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
      suggestion: "Use `new Intl.DateTimeFormat(locale, { dateStyle, timeZone }).format(date)` with an explicit locale and timeZone.",
    };
  },
};
