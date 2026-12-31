/** Guardrail `meta-scaffold-terminated`: a scaffold block must close after its start. */

export const metaScaffoldTerminated = {
  id: "meta-scaffold-terminated",
  label: "Scaffold block is terminated after its start",
  description:
    "The scaffold parser starts at `## Project Scaffolding` and ends at `## Guardrails`. If the terminator is before the start or missing, the block runs to EOF and returns the whole file.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");

    if (fileName && !/\.md$/iu.test(fileName)) {
      return { pass: true, note: "Not a markdown document, skipping" };
    }

    const lines = String(code).split("\n");
    const start = lines.findIndex((line) => /^##\s+Project Scaffolding\b/u.test(line));

    if (start < 0) {
      return { pass: true, note: "No scaffold block" };
    }

    const end = lines.findIndex((line, index) => index > start && /^##\s+Guardrails\b/u.test(line));

    if (end > start) {
      return { pass: true, note: "Scaffold block is terminated" };
    }

    const laterSection = lines.slice(start + 1).some((line) => /^##\s+/u.test(line));

    if (!laterSection) {
      return { pass: true, note: "Scaffold block runs to EOF with no later section" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["unterminated scaffold block: `## Project Scaffolding` has no `## Guardrails` terminator after it and runs past later sections to EOF"],
      suggestion: "Move `## Project Scaffolding` above `## Guardrails` or add an explicit end marker after the scaffold start so the parser stops at the block.",
    };
  },
};
