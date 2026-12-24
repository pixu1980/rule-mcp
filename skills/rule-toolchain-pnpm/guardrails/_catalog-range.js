/** Guardrail `pkg-catalog-range`: catalog entries carry exact versions, never ranges. */

/** The workspace settings file. */
const WORKSPACE_FILE = /(?:^|[\\/])pnpm-workspace\.ya?ml$/u;

/** Catalog sections whose entries are shared package versions. */
const CATALOG_SECTION = /^(catalog|catalogs)\s*:/u;

/** A mapping line: indented `key: value` with a scalar value. */
const MAPPING = /^\s+["']?([^"'#:][^:#]*?)["']?\s*:\s*(.+?)\s*$/u;

/** One exact version, no range operators. */
const EXACT = /^\d+\.\d+\.\d+(?:-[\w.]+)?(?:\+[\w.]+)?$/u;

/** Strip quotes and a trailing comment from a YAML scalar. */
function scalar(value) {
  return value
    .replace(/\s+#.*$/u, "")
    .replace(/^["']|["']$/gu, "")
    .trim();
}

/** Catalog entries that write a range instead of one version. */
function rangedCatalogEntries(code) {
  const ranged = [];
  let section = "";

  for (const line of code.split("\n")) {
    if (/^\S/u.test(line)) {
      const match = CATALOG_SECTION.exec(line);

      section = match ? match[1] : "";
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

    if (spec === "" || /^[|>[{]/u.test(spec) || EXACT.test(spec)) {
      continue;
    }

    ranged.push(`${section}.${match[1].trim()}: "${spec}"`);
  }

  return ranged;
}

export const pkgCatalogRange = {
  id: "pkg-catalog-range",
  label: "Catalog entries are exact versions, not ranges",
  description:
    "A catalog shares one version across workspace packages. A range in a catalog entry spreads that range to every package referencing it, so each install resolves a different tree.",
  check: (code, context) => {
    if (!WORKSPACE_FILE.test(String(context?.fileName ?? ""))) {
      return { pass: true, note: "Not a pnpm-workspace.yaml, skipping" };
    }

    const ranged = rangedCatalogEntries(String(code));

    return {
      pass: ranged.length === 0,
      failCount: ranged.length,
      detail: ranged.slice(0, 10),
      suggestion: "Pin each catalog entry to one exact version and reference it with the catalog: protocol.",
    };
  },
};
