/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the frontend router and a leaf. */

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;
const INLINE_TAGS = /^tags:\s*\[([^\]]*)\]/mu;
const BLOCK_TAG = /^\s*-\s*([^\n]+)$/u;
const LEAF_SUBJECT_TAGS = new Set(["react", "vue", "angular", "svelte", "solidjs", "astro"]);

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

export const frontendRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "Framework subject tags belong to the leaves; the frontend router keeps frontend, ui and index.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-frontend")) {
      return { pass: true, note: "Not the frontend router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => LEAF_SUBJECT_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a frontend leaf; the router keeps frontend, ui and index only`),
      suggestion: "Trim the router tags to frontend, ui and index; framework tags stay with the leaves.",
    };
  },
};
