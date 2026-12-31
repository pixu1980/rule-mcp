/** Guardrail `ci-no-allow-failure`: a failing CI gate cannot be hidden behind allow_failure. */

import { isPipelineFile } from "./_ci-source.js";

const ALLOW = /^\s*allow_failure:\s*true\b/imu;

export const ciNoAllowFailure = {
  id: "ci-no-allow-failure",
  label: "Failing CI gates cannot be hidden",
  description: "allow_failure: true lets a failing job pass the pipeline; remove it from gates.",
  check: (code, context) => {
    if (!isPipelineFile(context?.fileName)) return { pass: true, note: "Not a CI pipeline file, skipping" };
    const match = ALLOW.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["CI job sets allow_failure: true on a gate (ci-no-allow-failure)"],
      suggestion: "Remove allow_failure: true from required jobs.",
    };
  },
};
