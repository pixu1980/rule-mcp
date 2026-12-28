/** Frontmatter parsing helpers for the platform router guardrails. */

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;
const INLINE_TAGS = /^tags:\s*\[([^\]]*)\]/mu;
const BLOCK_TAG = /^\s*-\s*([^\n]+)$/u;

export function frontmatterBody(code) {
  return FRONTMATTER.exec(String(code).replaceAll("\r\n", "\n"))?.[1] ?? "";
}

export function frontmatterTags(code) {
  const body = frontmatterBody(code);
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

export function descriptionText(code) {
  const body = frontmatterBody(code);
  const lines = body.split("\n");
  const start = lines.findIndex((line) => /^description:/u.test(line));
  if (start === -1) return "";
  const parts = [lines[start].replace(/^description:\s*/u, "")];
  for (const line of lines.slice(start + 1)) {
    if (/^[A-Za-z0-9_-]+:/u.test(line)) break;
    if (/^\s+/u.test(line)) parts.push(line.trim());
    else break;
  }
  return parts.join(" ");
}
