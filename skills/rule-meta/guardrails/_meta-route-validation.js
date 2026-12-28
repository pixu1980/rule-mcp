/** Guardrail `meta-route-validation`: dynamic route parameters are validated before use. */

import { isJsFile } from "./_meta-source.js";

const PARAMS = /\bparams(?:\.[A-Za-z_$][\w$]*|\[[^\]]+\])/u;
const VALIDATED = /\b(?:parse|safeParse|validate|isUuid|isValid)\s*\(|\b(?:zod|schema|Schema)\b/u;

export const metaRouteValidation = {
  id: "meta-route-validation",
  label: "Dynamic route params are validated",
  description: "A dynamic route parameter used without validation carries any client string into the loader; validate it first.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a meta code file, skipping" };
    const text = String(code);
    if (!PARAMS.test(text) || VALIDATED.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["dynamic route parameter used without validation (meta-route-validation)"],
      suggestion: "Validate the route parameter with a schema before using it.",
    };
  },
};
