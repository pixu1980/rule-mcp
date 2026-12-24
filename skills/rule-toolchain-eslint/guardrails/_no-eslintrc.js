/** Guardrail `eslint-no-eslintrc`: a project on ESLint 10 has no legacy `.eslintrc` file. */

/** The removed config file names: `.eslintrc` and `.eslintrc.<ext>`. */
const ESLINTRC = /(?:^|[\\/])\.eslintrc(?:\.[^\\/]+)?$/u;

export const eslintNoEslintrc = {
  id: "eslint-no-eslintrc",
  label: "No legacy .eslintrc file",
  description: "ESLint 10 reads flat config only and removed the .eslintrc system. A .eslintrc file is dead configuration the tool ignores or rejects.",
  check: (code, context) => {
    const name = String(context?.fileName ?? "");

    if (name === "") {
      return { pass: true, note: "No file name, skipping" };
    }

    if (ESLINTRC.test(name)) {
      return {
        pass: false,
        failCount: 1,
        detail: [`legacy config file ${name}`],
        suggestion: "Convert it with `pnpm dlx @eslint/migrate-config .eslintrc.json` and delete the .eslintrc file.",
      };
    }

    return { pass: true, failCount: 0, detail: [] };
  },
};
