/** Guardrail `fe-list-key`: a rendered list item carries a stable key. */

import { isJsFile } from "./_frontend-source.js";

const MAP_JSX = /\.map\s*\([^)]*\)\s*=>\s*<[A-Za-z]/u;
const KEY = /\bkey\s*=/u;

export const frontendFeListKey = {
  id: "fe-list-key",
  label: "Rendered lists carry stable keys",
  description: "A rendered list without a stable key loses item identity on reorder; add key from a stable id.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a frontend code file, skipping" };
    const text = String(code);
    if (!MAP_JSX.test(text) || KEY.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["rendered list has no stable key (fe-list-key)"],
      suggestion: "Add key={item.id} to the list element.",
    };
  },
};
