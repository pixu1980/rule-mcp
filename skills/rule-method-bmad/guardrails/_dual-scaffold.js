/** Guardrail `bmad-dual-scaffold`: one _bmad root and one manifest per tree. */

const BMAD_ROOT = /^(.*?)(?:^|\/)_bmad(?:\/|$)/u;
const MANIFEST = /(?:^|\/)_bmad\/(?:.*\/)?(?:_manifest\.(?:ya?ml|md|json)|manifest\.(?:ya?ml|md|json))$/u;

/** The root prefix before a `_bmad/` segment, or undefined when the path is not inside one. */
function rootOf(file) {
  const match = /^(.*?)(?:^|\/)_bmad(?:\/|$)/u.exec(file);

  return match ? (match[1] ?? "") : undefined;
}

export const bmadDualScaffold = {
  id: "bmad-dual-scaffold",
  label: "One _bmad root and one manifest per repository",
  description: "Two `_bmad/` roots or two manifests mean two method scaffolds in one tree; one can carry a different method version than the other.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "no file list supplied" };
    }

    const roots = [...new Set(files.map(rootOf).filter((root) => root !== undefined))];
    const manifests = files.filter((file) => MANIFEST.test(file));
    const problems = [];

    if (roots.length > 1) {
      problems.push(`two _bmad roots: ${roots.map((root) => (root === "" ? "." : root)).join(", ")}`);
    }

    if (manifests.length > 1) {
      problems.push(`two manifests: ${manifests.join(", ")}`);
    }

    return {
      pass: problems.length === 0,
      failCount: problems.length,
      detail: problems,
      suggestion: "Keep one `_bmad/` root and one manifest recording the installed BMAD version.",
    };
  },
};
