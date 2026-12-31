/** Guardrail `file-tree-orphan-stylesheet`: a component stylesheet has a component beside it. */

const COMPONENT_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte"]);

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

function split(file) {
  const slash = file.lastIndexOf("/");

  return { dir: slash === -1 ? "." : file.slice(0, slash), name: slash === -1 ? file : file.slice(slash + 1) };
}

function isComponentDir(dir) {
  const name = dir.split("/").at(-1) ?? "";

  return /^[A-Z][A-Za-z0-9]*$/u.test(name);
}

function componentBase(name) {
  const dot = name.lastIndexOf(".");

  if (dot <= 0) {
    return null;
  }

  return COMPONENT_EXTENSIONS.has(name.slice(dot)) ? name.slice(0, dot) : null;
}

export const fileTreeOrphanStylesheet = {
  id: "file-tree-orphan-stylesheet",
  label: "Component stylesheet has a matching component file",
  description:
    "A component stylesheet is _Component.css beside _Component.js in a PascalCase component folder. A stylesheet with no matching component is an orphan; the fix reports it and never guesses between deletion and creating the component.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const normalized = files.map(normalize);
    const byDir = new Map();

    for (const file of normalized) {
      const { dir, name } = split(file);

      if (!byDir.has(dir)) {
        byDir.set(dir, []);
      }

      byDir.get(dir).push(name);
    }

    const orphans = [];

    for (const file of normalized) {
      const { dir, name } = split(file);

      if (!isComponentDir(dir) || !name.startsWith("_") || !/\.css$/iu.test(name)) {
        continue;
      }

      const base = name.slice(0, -4);
      const siblings = byDir.get(dir) ?? [];

      if (!siblings.some((sibling) => componentBase(sibling) === base)) {
        orphans.push(file);
      }
    }

    if (orphans.length === 0) {
      return { pass: true, note: "Every component stylesheet has a matching component" };
    }

    return {
      pass: false,
      failCount: orphans.length,
      detail: orphans.map((file) => `orphan stylesheet: ${file} has no matching component beside it`),
      suggestion: "Create the matching component file beside the stylesheet or remove the stylesheet; the fix never guesses.",
    };
  },
};
