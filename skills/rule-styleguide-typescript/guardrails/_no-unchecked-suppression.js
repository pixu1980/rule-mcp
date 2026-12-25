/** Guardrail `ts-no-unchecked-suppression`: use @ts-expect-error instead of an unchecked suppression. */

export const tsNoUncheckedSuppression = {
  id: "ts-no-unchecked-suppression",
  label: "Use @ts-expect-error, not an unchecked suppression",
  description: "@ts-ignore and @ts-nocheck hide an error even after it disappears. @ts-expect-error fails when the expected error is gone, so the suppression stays tested.",
  check: (code, context) => {
    const { countedVerdict, maskLiterals, tsSkipResult } = context.helpers;
    const skip = tsSkipResult(code, context);

    if (skip) {
      return skip;
    }

    const masked = maskLiterals(code);
    const hits = [...masked.matchAll(/@ts-(?:ignore|nocheck)\b/gu)].map((match) => `${match[0]} is an unchecked suppression`);

    return countedVerdict(hits, {
      maxDetail: 10,
      suggestion: "Use `// @ts-expect-error -- <reason>` with a reason on the same line; remove the suppression when the error disappears.",
    });
  },
};
