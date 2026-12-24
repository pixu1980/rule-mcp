/** Guardrail `husky-commitlint-scope`: a commitlint config enforces the mandatory scope. */

/** A commitlint config file name. */
const CONFIG_FILE = /(?:^|[\\/])(?:commitlint\.config\.[cm]?[jt]s|\.commitlintrc(?:\.[\w.-]+)?)$/u;

/** The rule the commit rule requires: scope-empty at severity 2 with value never. */
const SCOPE_RULE = /["']?scope-empty["']?\s*:\s*\[\s*2\s*,\s*["']never["']\s*\]/u;

/** Config text that names commitlint, for a pasted snippet with no file name. */
const MENTIONS = /commitlint|@commitlint/u;

export const huskyCommitlintScope = {
  id: "husky-commitlint-scope",
  label: "commitlint rejects an empty scope",
  description:
    'The repository commit rule requires type(scope): subject. A commitlint config without scope-empty: [2, "never"] accepts a bare fix: message, so the hook passes what the rule rejects.',
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const body = String(code);

    if (!CONFIG_FILE.test(fileName) && !(fileName === "" && MENTIONS.test(body))) {
      return { pass: true, note: "Not a commitlint config, skipping" };
    }

    if (SCOPE_RULE.test(body)) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ['no "scope-empty": [2, "never"] rule'],
      suggestion: 'Add "scope-empty": [2, "never"] to the commitlint rules so a commit without a scope is rejected.',
    };
  },
};
