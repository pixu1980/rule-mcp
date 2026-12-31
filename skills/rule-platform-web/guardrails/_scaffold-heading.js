/** Guardrail `platform-scaffold-heading`: the scaffold block heading must be parser-readable. */

const SCAFFOLD_HEADING = /^(#{1,6})\s+(scaffold(?:ing)?\b.*)$/iu;
const PARSER_PREFIX = /^## Project Scaffolding(?:\s|:|$)/u;

export const platformScaffoldHeading = {
  id: "platform-scaffold-heading",
  label: "Scaffold heading is parser-readable",
  description:
    "The scaffold parser looks for `## Project Scaffolding`. A scaffold block under another heading is never consumed and the template stays invisible to the init flow.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");

    if (fileName && !/\.md$/iu.test(fileName)) {
      return { pass: true, note: "Not a markdown document, skipping" };
    }

    const lines = String(code).split("\n");
    const bad = [];

    for (const [index, line] of lines.entries()) {
      const match = SCAFFOLD_HEADING.exec(line);

      if (!match) {
        continue;
      }

      if (PARSER_PREFIX.test(line) || (match[1].length === 1 && !match[2].includes(":"))) {
        continue;
      }

      bad.push(`scaffold heading the parser cannot read on line ${index + 1}: ${line.trim()}`);
    }

    if (bad.length === 0) {
      return { pass: true, note: "Scaffold headings use the parser marker or none is present" };
    }

    return {
      pass: false,
      failCount: bad.length,
      detail: bad,
      suggestion: "Use `## Project Scaffolding` as the scaffold heading so the parser can extract the block.",
    };
  },
};
