/** Guardrail `file-tree-depth`: folders stay at or above four directories below src/. */

const MAX_DEPTH = 4;

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

function depthInfo(fileName) {
  const parts = normalize(fileName)
    .split("/")
    .filter((part) => part !== "" && part !== ".");
  const dirs = parts.slice(0, -1);
  const srcIndex = dirs.lastIndexOf("src");

  return { dirs: srcIndex === -1 ? dirs : dirs.slice(srcIndex + 1), location: srcIndex === -1 ? "the root" : "src/" };
}

export const fileTreeDepth = {
  id: "file-tree-depth",
  label: "Folders stay at or above four directories below src",
  description:
    "A folder nested more than four directories below src/ is past the agreed depth. Deep paths make relative imports and navigation harder, and usually signal that a feature should be flattened.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");

    if (fileName === "") {
      return { pass: true, note: "No file name, skipping" };
    }

    const { dirs, location } = depthInfo(fileName);

    if (dirs.length <= MAX_DEPTH) {
      return { pass: true, note: `Depth ${dirs.length} is within ${MAX_DEPTH}` };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`${fileName} has ${dirs.length} directories below ${location}; the limit is ${MAX_DEPTH}`],
      suggestion: `Flatten the folder to at most four directories below src/, or move the feature closer to its parent.`,
    };
  },
};
