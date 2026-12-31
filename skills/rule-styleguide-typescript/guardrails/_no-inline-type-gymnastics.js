/** Guardrail `ts-no-inline-type-gymnastics`: no deeply nested conditional or mapped types in application code. */

const TYPE_ALIAS = /^\s*(?:export\s+)?type\s+([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*=\s*([\s\S]*?);/gmu;

export const tsNoInlineTypeGymnastics = {
  id: "ts-no-inline-type-gymnastics",
  label: "No deeply nested conditional or mapped types",
  description:
    "A conditional type nested inside another conditional, or a mapped type carrying a conditional or another mapped type, is a puzzle in application code. Name the domain type or isolate the generic behind a library abstraction.",
  check: (code, context) => {
    const { countedVerdict, stripLiterals, tsSkipResult } = context.helpers;
    const skip = tsSkipResult(code, context);

    if (skip) {
      return skip;
    }

    const detail = [];

    for (const match of stripLiterals(code).matchAll(TYPE_ALIAS)) {
      const name = match[1];
      const body = match[2];
      const conditionals = (body.match(/\bextends\b/gu) ?? []).length;
      const mapped = (body.match(/\[\s*[A-Za-z_$][\w$]*\s+in\s+/gu) ?? []).length;
      const nested = conditionals >= 2 || (conditionals >= 1 && mapped >= 1) || mapped >= 2;

      if (nested) {
        detail.push(`type "${name}" uses deeply nested conditional or mapped types`);
      }
    }

    return countedVerdict(detail, {
      maxDetail: 10,
      suggestion: "Replace the inline type gymnastics with a named interface or type, simplify it, or isolate the generic behind a domain abstraction.",
    });
  },
};
