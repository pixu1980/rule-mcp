/** Guardrail `pkg-exact-versions`: Dependencies are pinned exactly */

/** A pnpm workspace file (settings, overrides and catalogs). */
const WORKSPACE_FILE = /(?:^|[\\/])pnpm-workspace\.ya?ml$/u;

/** Top-level workspace sections whose string values are installed version specs. */
const PINNED_SECTION = /^(overrides|catalog|catalogs)\s*:/u;

/** A mapping line: indented `key: value` with a scalar value. */
const MAPPING = /^\s+["']?([^"'#:][^:#]*?)["']?\s*:\s*(.+?)\s*$/u;

/** Strip quotes and a trailing comment from a YAML scalar. */
function scalar(value) {
  return value
    .replace(/\s+#.*$/u, "")
    .replace(/^["']|["']$/gu, "")
    .trim();
}

/** Ranges in workspace overrides and catalog entries. */
function workspaceRanged(code, isPinned) {
  const ranged = [];
  let section = "";

  for (const line of code.split("\n")) {
    if (/^\S/u.test(line)) {
      section = PINNED_SECTION.exec(line)?.[1] ?? "";
      continue;
    }

    if (!section || line.trim() === "" || line.trim().startsWith("#")) {
      continue;
    }

    const match = MAPPING.exec(line);

    if (!match) {
      continue;
    }

    const spec = scalar(match[2]);

    if (spec === "" || /^[|>[{]/u.test(spec) || isPinned(spec)) {
      continue;
    }

    ranged.push(`${section}.${match[1].trim()}: "${spec}"`);
  }

  return ranged;
}

/** A verdict for the collected ranged specs. */
function verdict(ranged) {
  return {
    pass: ranged.length === 0,
    failCount: ranged.length,
    detail: ranged.slice(0, 10),
    suggestion:
      "Pin each one to the version currently installed (`pnpm add --save-exact <pkg>`), and put `saveExact: true` in pnpm-workspace.yaml so the next install does not reintroduce the range.",
  };
}

export const pkgExactVersions = {
  id: "pkg-exact-versions",
  label: "Dependencies are pinned exactly",
  description:
    "Every dependency, devDependency and optionalDependency is an exact version: no ^, ~, comparator, alternation, wildcard, x-range or dist-tag. Overrides and catalog entries in package.json and pnpm-workspace.yaml follow the same rule. A range leaves the subdependency tree free to change between two installs of the same commit. peerDependencies are exempt: a peer range states compatibility, it does not install anything.",
  check: (code, context) => {
    const { INSTALLED_GROUPS, isPinned, manifestOf } = context.helpers;
    const fileName = String(context?.fileName ?? "");

    if (WORKSPACE_FILE.test(fileName)) {
      return verdict(workspaceRanged(String(code), isPinned));
    }

    const manifest = manifestOf(code, context);

    if (!manifest) {
      return { pass: true, note: "Not a package.json, skipping" };
    }

    const ranged = [];

    for (const group of INSTALLED_GROUPS) {
      const entries = manifest[group];

      if (!entries || typeof entries !== "object") {
        continue;
      }

      for (const [name, spec] of Object.entries(entries)) {
        if (typeof spec !== "string" || isPinned(spec)) {
          continue;
        }

        ranged.push(`${group}.${name}: "${spec}"`);
      }
    }

    const overrides = manifest.pnpm?.overrides;

    if (overrides && typeof overrides === "object") {
      for (const [name, spec] of Object.entries(overrides)) {
        if (typeof spec !== "string" || isPinned(spec)) {
          continue;
        }

        ranged.push(`pnpm.overrides.${name}: "${spec}"`);
      }
    }

    return verdict(ranged);
  },
};
