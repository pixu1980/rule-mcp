/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the router and a leaf. */

import { frontmatterTags, isProcessRouter } from "./_process-source.js";

const LEAF_TAGS = new Set(["process", "adr", "code-review", "documentation", "methodology"]);

export const processRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "Subject tags claimed by the router and a leaf compete for one prompt; the router keeps only router-level tags.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isProcessRouter(fileName)) {
      return { pass: true, note: "Not the process router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => LEAF_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a leaf; the router does not own it`),
      suggestion: "Drop the leaf subject tags from the router; they stay with the leaves.",
    };
  },
};
