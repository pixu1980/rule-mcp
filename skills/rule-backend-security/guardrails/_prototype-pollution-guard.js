/** Guardrail `prototype-pollution-guard` (backlog): user input never deep-merges into normal objects. */

import { isJsFile } from "./_backend-security-source.js";

const UNSAFE =
  /Object\.assign\s*\([^,]+,\s*(?:req\.body|request\.body|userInput|input)\b|(?:_.merge|deepMerge|mergeDeep|lodash\.merge)\s*\([^)]*(?:req\.body|request\.body|userInput)/iu;

export const prototypePollutionGuard = {
  id: "prototype-pollution-guard",
  label: "User input cannot pollute prototypes",
  description: "Merging raw request input into an object lets __proto__/constructor keys reach Object.prototype. Merge into a null-prototype object with an allowlist.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!UNSAFE.test(text) || /Object\.create\s*\(\s*null\s*\)|pickAllowed|__proto__/u.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["raw user input merged into a normal object; prototype pollution risk"],
      suggestion: "Use Object.create(null), filter keys through an allowlist, or block __proto__/constructor in deep merges.",
    };
  },
};
