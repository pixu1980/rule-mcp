/** Shared README document helpers for the readme guardrails. */

const README_FILE = /(?:^|\/)readme\.md$/iu;

/** Whether a checked path is a README.md. */
export function isReadmeFile(fileName) {
  return README_FILE.test(String(fileName ?? ""));
}

function stripHtmlComments(text) {
  let result = String(text);

  for (;;) {
    const start = result.indexOf("<!--");

    if (start === -1) {
      return result;
    }

    const end = result.indexOf("-->", start + 4);

    if (end === -1) {
      result = `${result.slice(0, start)}${result.slice(start + 4)}`;
      continue;
    }

    result = `${result.slice(0, start)}${result.slice(end + 3)}`;
  }
}

/** Remove YAML frontmatter and HTML comments so they never count as prose. */
export function cleanMarkdown(body) {
  const text = String(body ?? "").replace(/^---\n[\s\S]*?\n---\n/u, "");

  return stripHtmlComments(text);
}

/** Markdown lines outside fenced code blocks. */
export function withoutFences(body) {
  const lines = [];
  let fence = null;

  for (const line of String(body ?? "").split("\n")) {
    const trimmed = line.trim();
    const marker = /^(```+|~~~+)/u.exec(trimmed);

    if (marker) {
      fence = fence === null ? marker[1] : fence === marker[1] ? null : fence;
      continue;
    }

    if (fence === null) {
      lines.push(line);
    }
  }

  return lines.join("\n");
}

/** The opening prose before the first section heading, skipping badges and lists. */
export function openingBlock(body) {
  const lines = cleanMarkdown(body).split("\n");
  const parts = [];
  let fence = null;

  for (const line of lines) {
    const trimmed = line.trim();
    const marker = /^(```+|~~~+)/u.exec(trimmed);

    if (marker) {
      fence = fence === null ? marker[1] : fence === marker[1] ? null : fence;
      continue;
    }

    if (fence !== null) {
      continue;
    }

    if (/^#{1,6}\s/u.test(trimmed)) {
      if (/^#\s/u.test(trimmed) && parts.length === 0) {
        continue;
      }

      break;
    }

    if (trimmed === "" || /^(?:[-*+]\s|\d+\.\s|\||>)/u.test(trimmed)) {
      continue;
    }

    if (/^!\[|^\[!\[|^\[[^\]]*\]\([^)]*\)$/u.test(trimmed) || /^([-*_]\s*){3,}$/u.test(trimmed)) {
      continue;
    }

    parts.push(trimmed);
  }

  return parts.join(" ").replaceAll(/\s+/gu, " ").trim();
}
