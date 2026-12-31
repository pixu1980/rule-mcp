/** Guardrail `ci-no-secret-echo`: no CI job echoes a secret to logs or output. */

import { isPipelineFile } from "./_ci-source.js";

const ECHO = /\becho\b[^\n]*(?:\$\{?[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|PASS|KEY|CREDENTIALS)[A-Z0-9_]*\}?|printenv)/iu;

export const ciNoSecretEcho = {
  id: "ci-no-secret-echo",
  label: "No CI job echoes a secret",
  description: "Echoing a secret variable writes it to job logs; keep it out of output.",
  check: (code, context) => {
    if (!isPipelineFile(context?.fileName)) return { pass: true, note: "Not a CI pipeline file, skipping" };
    if (!ECHO.test(String(code))) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["CI job echoes a secret variable to logs (ci-no-secret-echo)"],
      suggestion: "Never echo secret variables; mask them and keep them out of job output.",
    };
  },
};
