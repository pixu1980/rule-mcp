/** Guardrail `a11y-landmark-unique`: one main and one banner landmark per page. */

import { a11yRule } from "./_a11y-helpers.js";
import { hasAttr, openingTags, roleTokens } from "./_aria.js";

const SECTIONING = new Set(["article", "aside", "main", "nav", "section"]);

function landmarkOf(tag) {
  const tokens = roleTokens(tag);

  if (tokens === null) {
    return {};
  }

  if (tokens.includes("main")) {
    return { main: true };
  }

  if (tokens.includes("banner")) {
    return { banner: true };
  }

  if (hasAttr(tag, "role")) {
    return {};
  }

  if (tag.name === "main") {
    return { main: true };
  }

  if (tag.name === "header" && !tag.ancestors.some((ancestor) => SECTIONING.has(ancestor))) {
    return { banner: true };
  }

  return {};
}

export const a11yLandmarkUnique = a11yRule({
  id: "a11y-landmark-unique",
  wcag: "1.3.1",
  label: "One main and one banner landmark per page",
  description: "Two main or two banner landmarks leave a screen reader user choosing between duplicates with no way to tell which holds the page content or site header.",
  suggestion: "Keep one main and one top-level banner landmark; a nested article header is not a banner",
  find: (code, context) => {
    const counts = { main: 0, banner: 0 };
    const hits = [];

    for (const tag of openingTags(code, context, context?.helpers)) {
      const landmark = landmarkOf(tag);

      for (const kind of ["main", "banner"]) {
        if (landmark[kind]) {
          counts[kind] += 1;

          if (counts[kind] > 1) {
            hits.push(`duplicate ${kind} landmark on <${tag.name}>`);
          }
        }
      }
    }

    return hits;
  },
});
