/** Guardrail `eslint-suppression-reason`: every disable directive carries its reason after `--`. */

/** A lint suppression directive in a comment. */
const DIRECTIVE = /(?:\/\/|\/\*)\s*eslint-disable(?:-next-line|-line)?\b[^\n]*/u;

/** The explanation ESLint comments put after a `--` separator. */
const REASON = /\s--\s+\S/u;

/** Prose and data files are not linted sources. */
const NON_CODE = /\.(?:md|mdx|txt|json|jsonc|css|scss|html|yml|yaml)$/iu;

export const eslintSuppressionReason = {
  id: "eslint-suppression-reason",
  label: "Every suppression explains itself",
  description: "A disable comment without a reason is a permanent exception nobody can review. The `--` text names why the rule must stay off on that line.",
  check: (code, context) => {
    if (NON_CODE.test(context?.fileName ?? "")) {
      return { pass: true, note: "Not a JS or TS file, skipping" };
    }

    const offenders = [];

    for (const [index, line] of String(code).split("\n").entries()) {
      const match = line.match(DIRECTIVE);

      if (!match || REASON.test(match[0])) {
        continue;
      }

      offenders.push(`line ${index + 1}: ${line.trim()}`);
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Add the reason after `--`, as in `// eslint-disable-next-line no-console -- audit log`.",
    };
  },
};
