/** Guardrail `meta-router-linked`: every meta leaf links the rule-meta dispatcher. */

const META_LEAF = /(?:^|\/)(?:skills\/)?rule-meta-(?:astro|next|nuxt|remix)\/(?:SKILL\.md|references\/)/u;

export const metaRouterLinked = {
  id: "meta-router-linked",
  label: "Meta leaf links the rule-meta dispatcher",
  description: "A meta leaf that does not link rule-meta is unreachable from the area dispatcher. Link the dispatcher from the leaf and let the dispatcher list the leaf.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");

    if (fileName && !META_LEAF.test(fileName)) {
      return { pass: true, note: "Not a meta leaf document, skipping" };
    }

    if (/rule-meta\/SKILL\.md|\[rule-meta\]|`rule-meta`/u.test(String(code))) {
      return { pass: true, note: "Leaf links rule-meta" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["meta leaf does not link the rule-meta dispatcher"],
      suggestion: "Link the dispatcher with [rule-meta](../rule-meta/SKILL.md) in See also.",
    };
  },
};
