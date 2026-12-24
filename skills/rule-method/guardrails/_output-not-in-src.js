/** Guardrail `method-output-not-in-src`: methodology artifacts stay out of src/ and skills/. */

const SOURCE_PATH = /(?:^|\/)(?:src|skills)\//u;
const ARTIFACTS = [
  { name: "_bmad-output", marker: /(?:^|\/)_bmad-output(?:\/|$)/u },
  { name: ".specify", marker: /(?:^|\/)\.specify(?:\/|$)/u },
  { name: "openspec/changes", marker: /(?:^|\/)openspec\/changes(?:\/|$)/u },
];

export const methodOutputNotInSrc = {
  id: "method-output-not-in-src",
  label: "Methodology output is not committed under src or skills",
  description:
    "BMAD output, Spec Kit specifications and OpenSpec changes are working documents. Committed under src/ or skills/ they ship with the product and confuse source ownership.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "no file list supplied" };
    }

    const offenders = [];

    for (const file of files) {
      if (!SOURCE_PATH.test(file)) {
        continue;
      }

      const hit = ARTIFACTS.find((artifact) => artifact.marker.test(file));

      if (hit) {
        offenders.push(`${file} (${hit.name} under src/ or skills/)`);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Keep methodology output outside src/ and skills/, for example in docs/ or _bmad-output/.",
    };
  },
};
