/** Guardrail `observability-behavior-versions`: traces carry prompt, model, tool-schema and index versions. */

import { isJsFile } from "./_observability-source.js";

const TRACE = /\b(?:span|trace|startSpan|startActiveSpan)\b/iu;
const VERSIONS = [
  ["prompt", /\bprompt[._-]?version\b|\bpromptVersion\b/iu],
  ["model", /\bmodel[._-]?version\b|\bmodelVersion\b/iu],
  ["tool-schema", /\btool[._-]?schema[._-]?version\b|\btoolSchemaVersion\b/iu],
  ["index", /\bindex[._-]?version\b|\bindexVersion\b/iu],
];

export const observabilityBehaviorVersions = {
  id: "observability-behavior-versions",
  label: "Traces carry the versions that shape behavior",
  description: "To answer what changed, every trace record carries the version of prompt, model, tool schema and retrieval index that shaped it.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const text = String(code);
    if (!TRACE.test(text)) {
      return { pass: true, note: "No agent trace record, skipping" };
    }
    const missing = VERSIONS.filter(([, pattern]) => !pattern.test(text)).map(([name]) => name);
    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((name) => `trace record lacks ${name} version`),
      suggestion: "Record prompt, model, tool-schema and index versions on every trace record.",
    };
  },
};
