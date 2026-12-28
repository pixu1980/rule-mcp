/** Guardrail `router-tag-single-owner`: a detail tag has one owner, not the platform router and a leaf. */

import { frontmatterTags } from "./_platform-source.js";

const DETAIL_TAGS = new Set(["desktop", "electron", "tauri", "auth", "library", "web"]);

export const platformRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Detail tags have a single owner",
  description: "Platform detail tags belong to the leaves; the platform router keeps platform and index.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-platform")) {
      return { pass: true, note: "Not the platform router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => DETAIL_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a platform leaf; the router keeps platform and index only`),
      suggestion: "Reduce the router tags to platform and index; detail tags stay with the leaves.",
    };
  },
};
