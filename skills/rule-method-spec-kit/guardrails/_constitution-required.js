/** Guardrail `spec-kit-constitution-required`: a `.specify/` tree carries its project constitution. */

const SPECIFY_FILE = /(?:^|\/)\.specify\//u;
const CONSTITUTION = /(?:^|\/)\.specify\/memory\/constitution\.md$/u;

export const specKitConstitutionRequired = {
  id: "spec-kit-constitution-required",
  label: "Spec Kit tree carries its constitution",
  description:
    "Spec Kit starts with a project constitution that specs, plans and tasks inherit. A `.specify/` tree with no `.specify/memory/constitution.md` has no principle layer to check work against.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "no file list supplied" };
    }

    if (!files.some((file) => SPECIFY_FILE.test(file)) || files.some((file) => CONSTITUTION.test(file))) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["a .specify tree has no .specify/memory/constitution.md"],
      suggestion: "Create the project constitution with /speckit-constitution before adding specs and plans.",
    };
  },
};
