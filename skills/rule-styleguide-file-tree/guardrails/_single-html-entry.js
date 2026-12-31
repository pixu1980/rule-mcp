/** Guardrail `file-tree-single-html-entry`: only one entry HTML under src/. */

const SRC_INDEX_HTML = /(?:^|\/)src\/(?:.*\/)?index\.html$/u;

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

export const fileTreeSingleHtmlEntry = {
  id: "file-tree-single-html-entry",
  label: "Single index.html entry under src",
  description:
    "A project has one entry point HTML: src/index.html. Two index.html files under src leave the entry ambiguous, and a second HTML file belongs outside src or behind the one entry.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const entries = [...new Set(files.map(normalize).filter((file) => SRC_INDEX_HTML.test(file)))];

    if (entries.length <= 1) {
      return { pass: true, note: entries.length === 1 ? "One index.html under src" : "No index.html under src" };
    }

    return {
      pass: false,
      failCount: entries.length - 1,
      detail: entries.map((file) => `extra entry HTML: ${file}`),
      suggestion: "Keep one src/index.html entry point; remove or move the extra index.html files.",
    };
  },
};
