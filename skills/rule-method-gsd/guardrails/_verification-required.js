/** Guardrail `gsd-verification-required`: a GSD phase plan has a verification file before it is done. */

const PHASE_FILE = /^(.*(?:^|\/)\.?planning\/phases\/[^/]+)\/([^/]+)$/u;

export const gsdVerificationRequired = {
  id: "gsd-verification-required",
  label: "GSD phase plans have a verification file",
  description:
    "GSD Core's phase loop ends with verify, which walks through what was built before a phase is declared done. A phase directory with a PLAN.md and no VERIFICATION.md skipped that step.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "no file list supplied" };
    }

    const planned = new Set();
    const verified = new Set();

    for (const file of files) {
      const match = PHASE_FILE.exec(file);

      if (!match) {
        continue;
      }

      const [, dir, base] = match;

      if (base.endsWith("-PLAN.md")) {
        planned.add(dir);
      } else if (base.endsWith("-VERIFICATION.md")) {
        verified.add(dir);
      }
    }

    const missing = [...planned].filter((dir) => !verified.has(dir));

    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((dir) => `${dir} has a PLAN.md and no VERIFICATION.md`),
      suggestion: "Run the GSD verify step so each planned phase has its VERIFICATION.md before it ships.",
    };
  },
};
