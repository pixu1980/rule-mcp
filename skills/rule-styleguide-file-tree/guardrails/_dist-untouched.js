/** Guardrail `file-tree-dist-untouched`: dist/ and generated files are never edited by hand. */

const DIST_PATH = /(?:^|\/)dist\//u;
const GENERATED_HEADER = /^\s*(?:\/\/|\/\*|\*|#|<!--)\s*(?:@generated\b|generated file\b|auto-?generated\b|do not edit\b)/imu;

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

export const fileTreeDistUntouched = {
  id: "file-tree-dist-untouched",
  label: "dist and generated files are never edited by hand",
  description:
    "Files under dist/ and files with a generated header are build output. A hand edit disappears on the next build, so the source or the generator is the place to change.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");
    const detail = [];

    if (DIST_PATH.test(fileName)) {
      detail.push(`${fileName} is inside dist/`);
    }

    const header = GENERATED_HEADER.exec(String(code));

    if (header) {
      detail.push(`generated header: ${header[0].trim().slice(0, 80)}`);
    }

    if (detail.length === 0) {
      return { pass: true, note: "Source file, not generated output" };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Edit the source or the generator and rebuild; never hand-edit dist/ or a generated file.",
    };
  },
};
