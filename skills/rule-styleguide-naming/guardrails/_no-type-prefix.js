/** Guardrail `naming-no-type-prefix`: interfaces and type aliases avoid I/T prefixes. */

import { isNamingSource, maskSource } from "./_naming.js";

const TYPE_DECL = /\b(?:interface|type)\s+([IT][A-Z][A-Za-z0-9]*)\b/gu;

export const namingNoTypePrefix = {
  id: "naming-no-type-prefix",
  label: "Types and interfaces carry no I or T prefix",
  description: "Hungarian-style IUser or TUser prefixes repeat the type system in the name. Use the domain name directly, such as User or Config.",
  check: (code, context) => {
    if (!isNamingSource(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const masked = maskSource(code);
    const detail = [];

    for (const match of masked.matchAll(TYPE_DECL)) {
      const name = match[1];
      detail.push(`type "${name}" uses an I/T prefix`);
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Remove the I/T prefix: name the type after its domain, for example User instead of IUser.",
    };
  },
};
