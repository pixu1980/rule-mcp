/** Guardrail `ts-no-record-string-unknown`: Record<string, unknown> is not a default model. */

export const tsNoRecordStringUnknown = {
  id: "ts-no-record-string-unknown",
  label: "Record<string, unknown> is not a default shape",
  description:
    "A broad Record<string, unknown> drops every field name and type. Model known fields with a named interface or type; keep the broad record only at a genuinely dynamic boundary.",
  check: (code, context) => {
    const { countedVerdict, stripLiterals, tsSkipResult } = context.helpers;
    const skip = tsSkipResult(code, context);

    if (skip) {
      return skip;
    }

    const hits = stripLiterals(code).match(/Record\s*<\s*string\s*,\s*unknown\s*>/gu) ?? [];

    return countedVerdict(hits, {
      maxDetail: 10,
      trim: true,
      suggestion: "Use a named interface or type with the known fields, or keep Record<string, unknown> only at a genuinely dynamic boundary.",
    });
  },
};
