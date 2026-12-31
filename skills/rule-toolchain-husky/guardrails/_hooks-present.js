/** Guardrail `husky-hooks-present`: every hook a config declares has a matching hook file. */

/** The git hook names a config may declare. */
const HOOK_NAMES = new Set([
  "pre-commit",
  "prepare-commit-msg",
  "commit-msg",
  "post-commit",
  "pre-push",
  "pre-rebase",
  "post-checkout",
  "post-merge",
  "post-rewrite",
  "pre-receive",
  "update",
  "post-receive",
  "post-update",
]);

/** A top-level YAML key that names a hook. */
const YAML_HOOK = /^([a-z][a-z-]+)\s*:/gmu;

/** Whether an installed, tracked or husky hook file matches the hook name. */
function hasHookFile(files, hook) {
  const paths = [`.husky/${hook}`, `.githooks/${hook}`, `.git/hooks/${hook}`];

  return files.some((file) => paths.some((path) => file === path || file.endsWith(`/${path}`)));
}

/** Hook names a config file declares. */
function declaredHooks(body, fileName) {
  if (/\.ya?ml$/iu.test(fileName)) {
    return [...body.matchAll(YAML_HOOK)].map((match) => match[1]).filter((name) => HOOK_NAMES.has(name));
  }

  if (/(?:^|[\\/])package\.json$/u.test(fileName)) {
    try {
      const parsed = JSON.parse(body);
      const declared = [...Object.keys(parsed?.husky?.hooks ?? {}), ...Object.keys(parsed?.simpleGitHooks ?? {})];

      return declared.filter((name) => HOOK_NAMES.has(name));
    } catch {
      return [];
    }
  }

  return [];
}

export const huskyHooksPresent = {
  id: "husky-hooks-present",
  label: "Declared hooks have a matching hook file",
  description: "A hook declared in lefthook.yml or a package manifest only runs when a hook file exists for it under .husky/ or .githooks/ and is installed.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const declared = declaredHooks(String(code), fileName);

    if (declared.length === 0) {
      return { pass: true, note: "No declared hooks, skipping" };
    }

    if (!Array.isArray(context?.fileList)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const missing = declared.filter((hook) => !hasHookFile(context.fileList, hook));

    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((hook) => `${hook} is declared with no .husky or .githooks hook file`),
      suggestion: "Add the matching hook file under .husky/ or .githooks/ and install it so the declared hook runs.",
    };
  },
};
