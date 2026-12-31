/** Guardrail `i18n-no-hardcoded-strings`: visible markup text comes from a translation key. */

import { isUiFile, withoutComments } from "./_ui.js";

const EXPRESSION = /\{\{[^{}]*\}\}|\{[^{}]*\}/gu;

function hardcodedTexts(code) {
  const text = withoutComments(code)
    .replaceAll(/<script\b[^>]*>[\s\S]*?<\/script[^>]*>/giu, " ")
    .replaceAll(/<style\b[^>]*>[\s\S]*?<\/style[^>]*>/giu, " ")
    .replaceAll(EXPRESSION, " ");
  const hits = [];

  for (const match of text.matchAll(/>([^<>]+)</gu)) {
    const value = match[1]
      .replaceAll(/&[a-z#0-9]+;/giu, " ")
      .replaceAll(/\s+/gu, " ")
      .trim();

    if (/[A-Za-zÀ-ÿ]{2,}/u.test(value)) {
      hits.push(value.slice(0, 80));
    }
  }

  return hits;
}

export const i18nNoHardcodedStrings = {
  id: "i18n-no-hardcoded-strings",
  label: "Visible markup text comes from a translation key",
  description: "Literal text in a template stays English on every locale and cannot be found by extraction. Render visible text from a key, including text beside a placeholder.",
  check: (code, context) => {
    if (!isUiFile(context?.fileName)) {
      return { pass: true, note: "Not a UI file, skipping" };
    }

    const hits = hardcodedTexts(code);

    if (hits.length === 0) {
      return { pass: true, note: "No literal visible text found" };
    }

    return {
      pass: false,
      failCount: hits.length,
      detail: hits.map((text) => `hardcoded visible text: "${text}"`),
      suggestion: 'Replace literal text with a translation key, for example `{t("feature.key")}`.',
    };
  },
};
