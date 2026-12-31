/** Guardrail `bmad-expansion-current`: BMAD does not expand as Build More Architect Dreams. */

const STALE = /Build More Architect Dreams/iu;

export const bmadExpansionCurrent = {
  id: "bmad-expansion-current",
  label: "BMAD expansion is current",
  description: "BMAD stands for Breakthrough Method for Agile AI-Driven Development. Build More Architect Dreams was a retired invented expansion.",
  check: (code) => {
    const match = String(code).match(STALE);

    if (!match) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["retired expansion: Build More Architect Dreams"],
      suggestion: "State BMAD as Breakthrough Method for Agile AI-Driven Development.",
    };
  },
};
