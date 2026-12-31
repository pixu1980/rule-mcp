/** Guardrail `library-no-duplicate-file-tree`: the one-barrel-per-folder tree stays with its owner. */

const LIBRARY_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-library\/(?:SKILL\.md|references\/)/u;
const DUPLICATE_TREE = [
  /^#{1,6}\s+(?:file tree convention|barrel pattern)\b/imu,
  /\bEvery folder has an? `?index\.js`?\b/iu,
  /<-\s*Public API barrel\b/iu,
  /\bindex\.js`?\s+re-exports the public API\b/iu,
];

export const libraryNoDuplicateFileTree = {
  id: "library-no-duplicate-file-tree",
  label: "No duplicate file tree convention",
  description:
    "Rule-styleguide-file-tree owns the folder layout and the one-barrel-per-folder convention. A second tree or barrel section in the library skill drifts from that owner.",
  check: (code, context) => {
    if (context?.fileName && !LIBRARY_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not a library skill document, skipping" };
    }

    const match = DUPLICATE_TREE.find((pattern) => pattern.test(String(code)));

    if (!match) {
      return { pass: true, note: "No duplicated file tree convention" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["duplicate file tree or barrel convention; rule-styleguide-file-tree owns the tree layout"],
      suggestion: "Remove the duplicated tree convention and link rule-styleguide-file-tree, which owns the one-barrel-per-folder rule.",
    };
  },
};
