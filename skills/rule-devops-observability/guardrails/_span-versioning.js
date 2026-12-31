/** Guardrail `obs-span-versioning`: spans carry service and deployment version attributes. */

import { isJsFile } from "./_observability-source.js";

const SPAN = /\b(?:span|startSpan|startActiveSpan)\b/iu;
const VERSIONS = [
  ["service.version", /\bservice[._-]?version\b|\bserviceVersion\b/iu],
  ["deployment.sha", /\bdeployment[._-]?(?:sha|version)\b|\bdeploy[._-]?sha\b|\bcommitSha\b/iu],
];

export const obsSpanVersioning = {
  id: "obs-span-versioning",
  label: "Spans carry service and deployment versions",
  description: "Every span records the service version and deployment SHA so a trace can be tied to the build that produced it.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const text = String(code);
    if (!SPAN.test(text)) {
      return { pass: true, note: "No span construction, skipping" };
    }
    const missing = VERSIONS.filter(([, pattern]) => !pattern.test(text)).map(([name]) => name);
    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((name) => `span version attribute missing: ${name}`),
      suggestion: "Set service.version and deployment.sha (or serviceVersion/commitSha) on every span.",
    };
  },
};
