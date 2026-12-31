/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the router and a leaf. */

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;
const INLINE_TAGS = /^tags:\s*\[([^\]]*)\]/mu;
const BLOCK_TAG = /^\s*-\s*([^\n]+)$/u;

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

function childSuffixes(fileList) {
  if (!Array.isArray(fileList)) return [];
  return fileList.map((file) => /(?:^|\/)skills\/rule-backend-([a-z0-9-]+)\/SKILL\.md$/u.exec(String(file).replaceAll("\\", "/"))?.[1]).filter(Boolean);
}

export const backendRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "A subject tag claimed by the router and a child leaf has two owners; the router reserves umbrella and points at the leaf instead.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-backend")) {
      return { pass: true, note: "Not the backend router guide, skipping" };
    }
    const children = new Set(childSuffixes(context?.fileList));
    const collisions = frontmatterTags(code).filter((tag) => children.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by the router and child leaf rule-backend-${tag}`),
      suggestion: "Drop the leaf subject tag from the router; keep umbrella or router-level tags only.",
    };
  },
};
