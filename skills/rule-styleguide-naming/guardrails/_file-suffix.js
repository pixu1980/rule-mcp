/** Guardrail `naming-file-suffix`: component file suffixes come from the table. */

import { isNamingFile, normalize } from "./_naming.js";

const ALLOWED_SUFFIXES = new Set(["consts", "helpers", "types"]);
const TEST_SUFFIXES = new Set(["test", "spec"]);

export const namingFileSuffix = {
  id: "naming-file-suffix",
  label: "Component file suffix is in the convention table",
  description: "A component file uses no suffix or the listed .consts, .helpers and .types suffixes. A new suffix is added to the table before a file uses it.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName);

    if (!isNamingFile(fileName)) {
      return { pass: true, note: "Not a component source file, skipping" };
    }

    if (/(?:^|\/)__tests__\//u.test(fileName)) {
      return { pass: true, note: "Test file, skipping" };
    }

    const base = fileName.split("/").at(-1);
    const parts = base.split(".");

    if (!/^_[A-Z][A-Za-z0-9]*$/u.test(parts[0])) {
      return { pass: true, note: "Not a component file, skipping" };
    }

    const suffixes = parts.slice(1, -1);

    if (suffixes.length === 0 || (suffixes.length === 1 && (ALLOWED_SUFFIXES.has(suffixes[0]) || TEST_SUFFIXES.has(suffixes[0])))) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`component file "${base}" uses suffix .${suffixes.join(".")} outside the table`],
      suggestion: "Use no suffix or one of .consts.js, .helpers.js, .types.js; add a new suffix to the convention table before using it.",
    };
  },
};
