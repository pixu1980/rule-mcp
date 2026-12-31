/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the meta router and a leaf. */

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;
const INLINE_TAGS = /^tags:\s*\[([^\]]*)\]/mu;
const BLOCK_TAG = /^\s*-\s*([^\n]+)$/u;
const LEAF_SUBJECT_TAGS = new Set(["ssr", "ssg", "islands", "routing"]);

function frontmatterTags(code) {
  const body = FRONTMATTER.exec(String(code).replaceAll("\r\n", "\n"))?.[1];
  if (!body) return [];
  const inline = INLINE_TAGS.exec(body)?.[1];
  if (inline) {
    return inline
      .split(",")
      .map((tag) =>
        tag
          .trim()
          .replace(/^["']|["']$/gu, "")
          .toLowerCase(),
      )
      .filter(Boolean);
  }
  const tags = [];
  let inTags = false;
  for (const line of body.split("\n")) {
    if (/^tags:\s*$/u.test(line)) {
      inTags = true;
      continue;
    }
    if (inTags) {
      const match = BLOCK_TAG.exec(line);
      if (!match) break;
      tags.push(
        match[1]
          .trim()
          .replace(/^["']|["']$/gu, "")
          .toLowerCase(),
      );
    }
  }
  return tags;
}

export const metaRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "Rendering and routing subject tags belong to the meta leaves; the router keeps meta, meta-framework and dispatcher.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-meta")) {
      return { pass: true, note: "Not the meta router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => LEAF_SUBJECT_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a meta leaf; the router keeps meta, meta-framework and dispatcher only`),
      suggestion: "Trim the router tags to meta, meta-framework and dispatcher; ssr, ssg, islands and routing stay with the leaves.",
    };
  },
};
