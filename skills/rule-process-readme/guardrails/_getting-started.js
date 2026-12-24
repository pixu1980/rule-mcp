/** Guardrail `readme-getting-started`: instructions do not defer to the reader. */

import { isReadmeFile, withoutFences } from "./_readme-doc.js";

const DEFERRING = [
  /\b(?:configure|adjust|modify|update|set|change|edit|fill\s+(?:in|out)|replace|copy|install)\b[^.\n]{0,100}\b(?:as\s+needed|as\s+appropriate|as\s+required|as\s+necessary|if\s+needed|accordingly|to\s+your\s+(?:needs|requirements|preferences|environment|setup))\b/iu,
  /\b(?:set|configure|define|specify|provide)\s+(?:the\s+)?(?:appropriate|relevant|necessary|required|your\s+own)\b/iu,
];

export const readmeGettingStarted = {
  id: "readme-getting-started",
  label: "Getting started gives explicit copy-pasteable instructions",
  description:
    "Getting started must work from a clean machine. Phrases such as 'configure as needed' or 'set the appropriate environment variables' defer to the reader instead of giving the command.",
  check: (code, context) => {
    if (!isReadmeFile(context?.fileName)) {
      return { pass: true, note: "Not a README, skipping" };
    }

    const prose = withoutFences(code);
    const detail = [];

    for (const pattern of DEFERRING) {
      for (const match of prose.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))) {
        detail.push(`deferring instruction: ${match[0].trim()}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Replace the deferring phrase with the exact command, value, or steps the reader should run.",
    };
  },
};
