/** Shared Markdown file trigger and fenced/frontmatter line scanner. */

const MARKDOWN_FILE = /\.md$/iu;

/** Normalize a file name for extension checks. */
export function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

/** Only .md files are in scope; .mdx and other text formats skip. */
export function isMarkdownFile(fileName) {
  return MARKDOWN_FILE.test(normalize(fileName));
}

/** Split source into lines without losing line numbers. */
export function splitLines(code) {
  return String(code).split(/\r?\n/u);
}

/** Mark fenced code and YAML frontmatter lines, and collect opening fences. */
export function scanMarkdown(code) {
  const lines = splitLines(code);
  const skip = new Array(lines.length).fill(false);
  const fences = [];
  let start = 0;

  if (lines[0]?.trim() === "---") {
    const close = lines.findIndex((line, index) => index > 0 && line.trim() === "---");

    if (close > 0) {
      for (let index = 0; index <= close; index += 1) {
        skip[index] = true;
      }

      start = close + 1;
    }
  }

  let fence = null;

  for (let index = start; index < lines.length; index += 1) {
    const line = lines[index];

    if (fence) {
      skip[index] = true;

      if (new RegExp(String.raw`^ {0,3}${fence.char}{${fence.length},}\s*$`, "u").test(line)) {
        fence = null;
      }

      continue;
    }

    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/u.exec(line);

    if (open) {
      fence = { char: open[1][0], length: open[1].length };
      fences.push({ line: index + 1, info: open[2].trim() });
      skip[index] = true;
    }
  }

  return { lines, skip, fences };
}

/** Lines outside fenced code and frontmatter, preserving line numbers. */
export function visibleLines(code) {
  const { lines, skip } = scanMarkdown(code);

  return lines.map((line, index) => (skip[index] ? "" : line));
}

/** Remove inline code spans so examples inside backticks do not trigger rules. */
export function withoutInlineCode(text) {
  return String(text).replaceAll(/`+[^`]*`+/gu, " ");
}

/** ATX headings outside fenced code and frontmatter. */
export function markdownHeadings(code) {
  const { lines, skip } = scanMarkdown(code);
  const headings = [];

  for (const [index, line] of lines.entries()) {
    if (skip[index]) {
      continue;
    }

    const match = /^ {0,3}(#{1,6})(?!#)(?:[ \t]+|$)/u.exec(line);

    if (match) {
      headings.push({ level: match[1].length, line: index + 1 });
    }
  }

  return headings;
}
