/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the router and a leaf. */

import { frontmatterTags, isUiRouter } from "./_ui-source.js";

const LEAF_TAGS = new Set(["ui", "frontend", "design-system", "accessibility", "components"]);

export const uiRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "A subject tag claimed by the router and a leaf competes for one prompt; the router keeps only single-owner tags.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isUiRouter(fileName)) {
      return { pass: true, note: "Not the ui router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => LEAF_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a leaf; the router does not own it`),
      suggestion: "Trim the router tags to the single-owner set (interaction-design).",
    };
  },
};
