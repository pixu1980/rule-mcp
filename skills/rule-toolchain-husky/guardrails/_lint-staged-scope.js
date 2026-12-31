/** Guardrail `husky-lint-staged-scope`: lint-staged commands stay on the staged files. */

/** A lint-staged config file name. */
const CONFIG_FILE = /(?:^|[\\/])(?:lint-staged\.config\.[cm]?[jt]s|\.lintstagedrc(?:\.[\w.-]+)?)$/u;

/** The package.json field name. */
const PACKAGE_KEY = /["']?lint-staged["']?\s*:/u;

/** A quoted linter command inside a JS config. */
const COMMAND_STRING = /["'`]([^"'`]*\b(?:biome|eslint|prettier)\b[^"'`]*)["'`]/gu;

/** A whole-tree target argument: a bare dot, a dot slash or a globstar slash star. */
const WHOLE_TREE = /(?:^|\s)(?:\.\/?|\*\*\/\*)(?=\s|$)/u;

/** Every command string inside a lint-staged value. */
function commandsOf(value, out = []) {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      commandsOf(item, out);
    }
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      commandsOf(item, out);
    }
  }

  return out;
}

/** Commands from a package.json lint-staged field, or undefined when it has none. */
function packageCommands(body) {
  try {
    const parsed = JSON.parse(body);

    return parsed?.["lint-staged"] ? commandsOf(parsed["lint-staged"]) : undefined;
  } catch {
    return undefined;
  }
}

export const huskyLintStagedScope = {
  id: "husky-lint-staged-scope",
  label: "lint-staged commands target the staged set",
  description:
    "lint-staged appends the staged files to each command. A command that names `.` or `**/*` ignores that set and scans the whole tree, which is what makes a commit slow.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const body = String(code);
    const byFile = CONFIG_FILE.test(fileName);
    const byPackage = /(?:^|[\\/])package\.json$/u.test(fileName) && PACKAGE_KEY.test(body);

    if (!byFile && !byPackage) {
      return { pass: true, note: "Not a lint-staged config, skipping" };
    }

    const commands = byPackage ? (packageCommands(body) ?? []) : [...body.matchAll(COMMAND_STRING)].map((match) => match[1]);
    const offenders = commands.filter((command) => WHOLE_TREE.test(command));

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.map((command) => `${command.trim()} targets the whole tree`),
      suggestion: "Drop the `.` or `**/*` target; lint-staged appends the staged files to each command.",
    };
  },
};
