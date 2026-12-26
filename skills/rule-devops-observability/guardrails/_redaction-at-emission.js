/** Guardrail `observability-redaction-at-emission`: telemetry masks payloads at the emission point. */

import { isJsFile } from "./_observability-source.js";

const TELEMETRY_CALL = /\b(?:logger|console|tracer)\.\w+\s*\(([^\n]*)\)/gu;
const PAYLOAD = /\b(?:request|user)\b/u;
const MASKED = /\b(?:redact|mask|sanitize)\w*\s*\(/iu;

export const observabilityRedactionAtEmission = {
  id: "observability-redaction-at-emission",
  label: "Redact at the point of emission",
  description: "Logging or tracing a request/user payload without masking at emission leaks PII into telemetry stores. Redact before the call; retrofitting later is a bad month.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(TELEMETRY_CALL)) {
      const args = match[1] ?? "";
      if (PAYLOAD.test(args) && !MASKED.test(args)) {
        detail.push(`unmasked telemetry payload at emission: ${match[0].trim().slice(0, 100)}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Mask request/user payloads at the emission point (redact(), mask()), before the logger or tracer receives them.",
    };
  },
};
