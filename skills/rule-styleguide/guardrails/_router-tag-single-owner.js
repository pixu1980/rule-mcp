/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the router and a leaf. */

import { frontmatterTags, isStyleguideRouter } from "./_styleguide-source.js";

const LEAF_TAGS = new Set(["styleguide", "html", "css", "javascript", "a11y", "i18n", "naming", "comments", "file-tree", "conventions", "formatting"]);

export const styleguideRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "A subject tag claimed by the router and a leaf competes for one prompt; the router keeps only single-owner tags.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isStyleguideRouter(fileName)) {
      return { pass: true, note: "Not the styleguide router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => LEAF_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a styleguide leaf; the router does not own it`),
      suggestion: "Drop leaf subject tags from the router; keep only single-owner routing tags.",
    };
  },
};
