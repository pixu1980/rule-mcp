/** Guardrail `readme-opening-block`: the first paragraph states what, benefit and difference. */

import { cleanMarkdown, isReadmeFile, openingBlock } from "./_readme-doc.js";

const WHAT =
  /\b(?:is|are|was|were|provides?|offers?|builds?|runs?|generates?|creates?|serves?|manages?|checks?|sends?|routes?|formats?|parses?|converts?|stores?|reads?|writes?|tools?|library|package|framework|server|cli|generator|parser|formatter|router|app|application|service|agent|plugin|module|compiler|engine|platform|system|database|api|sdk|skill|skills)\b/iu;
const BENEFIT =
  /\b(?:so|lets?|helps?|makes?|saves?|allows?|enables?|gives?|faster|smaller|easier|safer|simpler|secure|tiny|lightweight|reliable|without|reduces?|removes?|works?\s+on|runs?\s+on|no\s+cost|free)\b/iu;
const DIFFERENCE = /\b(?:unlike|instead\s+of|compared\s+(?:to|with)|alternative|only|unique|first|without|faster\s+than|smaller\s+than|no\s+[a-z]+|rather\s+than|different)\b/iu;

export const readmeOpeningBlock = {
  id: "readme-opening-block",
  label: "README opening states what, benefit and difference",
  description:
    "The first paragraph is where a reader decides whether to continue. It must answer what the project does, how the reader benefits, and what makes it different from alternatives.",
  check: (code, context) => {
    if (!isReadmeFile(context?.fileName)) {
      return { pass: true, note: "Not a README, skipping" };
    }

    const opening = openingBlock(cleanMarkdown(code));

    if (opening === "") {
      return {
        pass: false,
        failCount: 1,
        detail: ["no opening paragraph before the first section"],
        suggestion: "Open with one paragraph answering what the project does, how the reader benefits, and what makes it different.",
      };
    }

    const missing = [];

    if (!WHAT.test(opening)) {
      missing.push("missing what");
    }

    if (!BENEFIT.test(opening)) {
      missing.push("missing benefit");
    }

    if (!DIFFERENCE.test(opening)) {
      missing.push("missing difference");
    }

    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing,
      suggestion: "State what the project is, how the reader benefits, and what makes it different from alternatives in the opening paragraph.",
    };
  },
};
