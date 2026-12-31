/** Guardrail `ts-no-non-null-assertion`: narrow instead of asserting non-null. */

export const tsNoNonNullAssertion = {
  id: "ts-no-non-null-assertion",
  label: "No non-null assertion",
  description: "The postfix ! assertion tells the compiler to ignore a possible null or undefined value. Narrow or check the value instead.",
  check: (code, context) => {
    const { countedVerdict, stripLiterals, tsSkipResult } = context.helpers;
    const skip = tsSkipResult(code, context);

    if (skip) {
      return skip;
    }

    const hits = stripLiterals(code).match(/(?:[A-Za-z0-9_$)\]]|<[^<>\n]*>)!(?!=)/gu) ?? [];

    return countedVerdict(hits, {
      maxDetail: 10,
      trim: true,
      suggestion: "Narrow or check the value before use instead of a non-null assertion (!).",
    });
  },
};
