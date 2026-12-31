/** Guardrail `solidjs-guardrail-ids-real`: rule ids named in the body are exported. */

import { isMarkdown } from "./_solidjs-source.js";

const NAMED_ID = /\*\*([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\*\*/gu;

export const solidjsGuardrailIdsReal = {
  id: "solidjs-guardrail-ids-real",
  label: "Rule ids named in the body exist",
  description: "A body that names a rule id no guardrails folder exports describes a check that does not run. Every named id must exist in context.ruleIds.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isMarkdown(fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    if (fileName && !/rule-frontend-solidjs\//u.test(fileName)) {
      return { pass: true, note: "Not the SolidJS leaf, skipping" };
    }
    const ruleIds = context?.ruleIds;
    if (!Array.isArray(ruleIds)) {
      return { pass: true, note: "No rule list injected, skipping" };
    }
    const known = new Set(ruleIds);
    const named = [...String(code).matchAll(NAMED_ID)].map((match) => match[1]);
    const missing = [...new Set(named)].filter((id) => !known.has(id));
    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((id) => `named rule id is not exported by any guardrails folder: ${id}`),
      suggestion: "Replace the near-miss id with the real exported id, or delete the line and point at the owning skill.",
    };
  },
};
