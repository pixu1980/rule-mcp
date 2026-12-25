/** Guardrail `i18n-no-string-concat`: a translatable sentence is one key, not concatenated parts. */

import { isUiFile, withoutComments } from "./_ui.js";

const TRANSLATION_CONCAT = /\b(?:\$?t|translate)\s*\([^)]*\)\s*\+|\+\s*(?:\$?t|translate)\s*\(/u;
const STRING_LITERAL = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/gu;
const TEMPLATE_LITERAL = /`(?:\\.|[^`\\])*`/gu;
const TEMPLATE_EXPRESSION = /\$\{(?:[^{}]|\{[^{}]*\})*\}/gu;

function adjacentPlus(text, start, end) {
  const before = text.slice(0, start).trimEnd();
  const after = text.slice(end).trimStart();

  return (before.endsWith("+") && !before.endsWith("++")) || after.startsWith("+");
}

function looksLikeProse(value) {
  return /[A-Za-zÀ-ÿ]/u.test(value) && /\s|[.!?]/u.test(value);
}

function looksLikeTemplateProse(value) {
  if (!looksLikeProse(value) || /[/\\_:\-]/u.test(value)) {
    return false;
  }

  return value.replaceAll(/[^A-Za-zÀ-ÿ]/gu, "").length >= 4;
}

export const i18nNoStringConcat = {
  id: "i18n-no-string-concat",
  label: "A translatable sentence is not built by concatenation",
  description:
    "A sentence assembled from string fragments, a template literal or several translation calls cannot be reordered by a translator. Use one key with ICU placeholders and plural/select grammar.",
  check: (code, context) => {
    if (!isUiFile(context?.fileName)) {
      return { pass: true, note: "Not a UI file, skipping" };
    }

    const text = withoutComments(code);
    const detail = [];

    if (TRANSLATION_CONCAT.test(text)) {
      detail.push("translation calls concatenated into one sentence");
    }

    for (const match of text.matchAll(STRING_LITERAL)) {
      const literal = match[0];
      const content = literal.slice(1, -1);

      if (looksLikeProse(content) && adjacentPlus(text, match.index, match.index + literal.length)) {
        detail.push(`string concatenation builds a message: ${literal.slice(0, 60)}`);
      }
    }

    for (const match of text.matchAll(TEMPLATE_LITERAL)) {
      const literal = match[0];

      if (!/\$\{/u.test(literal)) {
        continue;
      }

      const staticPart = literal.slice(1, -1).replaceAll(TEMPLATE_EXPRESSION, " ");

      if (looksLikeTemplateProse(staticPart)) {
        detail.push(`template literal mixes text with a value: ${literal.slice(0, 60)}`);
      }
    }

    const unique = [...new Set(detail)];

    if (unique.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: unique.length,
      detail: unique,
      suggestion: "Use one translation key with ICU placeholders instead of concatenating text.",
    };
  },
};
