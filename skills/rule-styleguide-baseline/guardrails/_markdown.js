/** Prose extraction for the Markdown-reading Baseline guardrails. */

const MARKDOWN_FILE = /\.(?:md|markdown|mdx)$/iu;

export function isMarkdownFile(fileName) {
  return MARKDOWN_FILE.test(String(fileName ?? ""));
}

/** Sentences in Markdown prose: frontmatter, code fences and comments removed. */
export function markdownSentences(code) {
  let text = String(code ?? "").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/u, "");

  text = text
    .replaceAll(/```[\s\S]*?```/gu, "\n\n")
    .replaceAll(/~~~[\s\S]*?~~~/gu, "\n\n")
    .replaceAll(/<!--[\s\S]*?-->/gu, " ");

  const sentences = [];

  for (const block of text.split(/\n\s*\n/u)) {
    const joined = block
      .split("\n")
      .map((line) => line.replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+|\d+\.\s+)/u, "").replaceAll("|", " "))
      .join(" ")
      .replaceAll(/\s+/gu, " ")
      .trim();

    if (joined === "") {
      continue;
    }

    for (const sentence of joined.split(/(?<=[.!?])\s+(?=[A-Z0-9"`'(])/u)) {
      const trimmed = sentence.trim();

      if (trimmed !== "") {
        sentences.push(trimmed);
      }
    }
  }

  return sentences;
}
