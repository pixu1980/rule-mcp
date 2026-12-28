/** Guardrail `router-tag-single-owner`: a subject tag has one owner, not the data router and a leaf. */

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;
const INLINE_TAGS = /^tags:\s*\[([^\]]*)\]/mu;
const BLOCK_TAG = /^\s*-\s*([^\n]+)$/u;
const LEAF_SUBJECT_TAGS = new Set(["sql", "nosql", "postgresql", "mysql", "mongodb", "sqlite", "duckdb", "indexed-db", "indexeddb", "validation"]);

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

export const dataRouterTagSingleOwner = {
  id: "router-tag-single-owner",
  label: "Subject tags have a single owner",
  description: "A subject tag such as sql or nosql belongs to the leaf that teaches it; the data router keeps data, database and index.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-data")) {
      return { pass: true, note: "Not the data router guide, skipping" };
    }
    const collisions = frontmatterTags(code).filter((tag) => LEAF_SUBJECT_TAGS.has(tag));
    if (collisions.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: collisions.length,
      detail: collisions.map((tag) => `tag ${tag} is claimed by a data leaf; the router keeps router-level tags only`),
      suggestion: "Reduce the router tags to data, database and index; leaf tags stay with the leaves.",
    };
  },
};
