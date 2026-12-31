/** Guardrail `readme-no-directory-tree`: README prose does not carry a hand-maintained tree. */

import { isReadmeFile } from "./_readme-doc.js";

const TREE_LINE = /^[\s|`+]*?(?:├|└|│|\|--|`--|\+--)/mu;

export const readmeNoDirectoryTree = {
  id: "readme-no-directory-tree",
  label: "README carries no hand-maintained directory tree",
  description: "A directory tree written by hand is wrong within a month and displaces the architecture paragraph. Describe the components and how they talk instead.",
  check: (code, context) => {
    if (!isReadmeFile(context?.fileName)) {
      return { pass: true, note: "Not a README, skipping" };
    }

    const match = TREE_LINE.exec(String(code));

    return {
      pass: match === null,
      failCount: match === null ? 0 : 1,
      detail: match === null ? [] : [`hand-maintained directory tree: ${match[0].trim()}`],
      suggestion: "Replace the directory tree with an architecture paragraph naming the components and how they interact.",
    };
  },
};
