/** Guardrail `method-single-framework`: one methodology framework per repository, or FRAMEWORK.md names the active one. */

const FRAMEWORKS = [
  { name: "BMAD", marker: /(?:^|\/)_bmad(?:\/|$)/u },
  { name: "Spec Kit", marker: /(?:^|\/)\.specify(?:\/|$)/u },
  { name: "OpenSpec", marker: /(?:^|\/)openspec(?:\/|$)/u },
];
const FRAMEWORK_FILE = /(?:^|\/)FRAMEWORK\.md$/u;

export const methodSingleFramework = {
  id: "method-single-framework",
  label: "One methodology framework per repository",
  description: "Two framework marker sets in one repository invite conflicting workflows; a root FRAMEWORK.md must name the active framework when two are present.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "no file list supplied" };
    }

    const present = FRAMEWORKS.filter((framework) => files.some((file) => framework.marker.test(file)));

    if (present.length < 2) {
      return { pass: true, failCount: 0, detail: [] };
    }

    if (files.some((file) => FRAMEWORK_FILE.test(file))) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`framework markers for ${present.map((framework) => framework.name).join(", ")} with no FRAMEWORK.md`],
      suggestion: "Keep one methodology framework per repository, or add a root FRAMEWORK.md naming the active one.",
    };
  },
};
