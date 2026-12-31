/** Guardrail `ce-valid`: custom elements define a valid hyphenated tag name. */

import { isJsFile } from "./_frontend-source.js";

const DEFINE = /customElements\.define\s*\(\s*["']([^"']+)["']/gu;

export const frontendCeValid = {
  id: "ce-valid",
  label: "Custom elements define valid names",
  description: "A custom element tag name must contain a hyphen and be lowercase; define() rejects anything else.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a frontend code file, skipping" };
    const bad = [];
    for (const match of String(code).matchAll(DEFINE)) {
      if (!match[1].includes("-") || match[1] !== match[1].toLowerCase()) bad.push(match[1]);
    }
    if (bad.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: bad.length,
      detail: bad.map((name) => `custom element name ${name} is not a valid hyphenated lowercase tag`),
      suggestion: "Use a lowercase hyphenated custom element name such as my-widget.",
    };
  },
};
