/** Guardrail `ci-provenance`: build jobs carry provenance or attestation metadata. */

import { isPipelineFile } from "./_ci-source.js";

const BUILD = /^\s*(?:stage:\s*build\b|build:)/imu;
const PROVENANCE = /provenance|attestation|attest|slsa|cosign|sigstore|predicate/iu;

export const ciProvenance = {
  id: "ci-provenance",
  label: "Builds carry provenance metadata",
  description: "A build with no provenance or attestation metadata cannot prove what it produced; attest it in the pipeline.",
  check: (code, context) => {
    if (!isPipelineFile(context?.fileName)) return { pass: true, note: "Not a CI pipeline file, skipping" };
    const text = String(code);
    if (!BUILD.test(text) || PROVENANCE.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["build job carries no provenance or attestation metadata (ci-provenance)"],
      suggestion: "Attest the build with provenance metadata (for example cosign attest).",
    };
  },
};
