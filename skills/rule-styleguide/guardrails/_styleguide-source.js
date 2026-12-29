/** File-scope helpers for the styleguide router guardrails. */

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;
const BLOCK_TAG = /^\s*-\s*([^\n]+)$/u;
const INLINE_TAGS = /^tags:\s*\[([^\]]*)\]/mu;

export function isStyleguideRouter(fileName) {
  return /(?:^|\/)skills\/rule-styleguide\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function frontmatterTags(code) {
  const body = FRONTMATTER.exec(String(code).replaceAll("\r\n", "\n"))?.[1] ?? "";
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
