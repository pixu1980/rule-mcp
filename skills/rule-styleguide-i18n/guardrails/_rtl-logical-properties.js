/** Guardrail `i18n-rtl-logical-properties`: UI stylesheets use logical direction properties. */

import { isUiFile, withoutComments } from "./_ui.js";

const PHYSICAL =
  /\b(?:margin|padding|border)-(?:left|right)(?:-(?:width|style|color))?\s*:|\btext-align\s*:\s*(?:left|right)\b|\bfloat\s*:\s*(?:left|right)\b|\b(?:left|right)\s*:\s*[^;{}\n]+/giu;

export const i18nRtlLogicalProperties = {
  id: "i18n-rtl-logical-properties",
  label: "RTL layouts use logical CSS properties",
  description:
    "margin-left, padding-right, border-left, left/right offsets and text-align: left/right hardcode a physical direction. Logical properties mirror automatically when dir is rtl.",
  check: (code, context) => {
    if (!isUiFile(context?.fileName)) {
      return { pass: true, note: "Not a UI file, skipping" };
    }

    const text = withoutComments(code);
    const hits = [...new Set([...text.matchAll(PHYSICAL)].map((match) => match[0].trim().slice(0, 80)))];

    if (hits.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: hits.length,
      detail: hits.map((hit) => `physical property ${hit}`),
      suggestion: "Use logical properties: margin-inline-start/end, padding-inline-start/end, border-inline-start/end, inset-inline-start/end and text-align: start/end.",
    };
  },
};
