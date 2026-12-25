/** Source-file and comment scanning helpers for the comment guardrails. */

const SOURCE_FILE = /\.(?:[cm]?[jt]sx?|css|scss|less|sass|py|rb|go|rs|java|kt|swift|php|sh|bash|ps1|c|h|cc|cpp|hpp)$/iu;

export function isSourceFile(fileName) {
  return SOURCE_FILE.test(String(fileName ?? ""));
}

/** Real comments outside strings and template literals. */
export function scanComments(code) {
  const text = String(code);
  const comments = [];
  let index = 0;

  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];

    if (char === "'" || char === '"' || char === "`") {
      const quote = char;
      index += 1;

      while (index < text.length) {
        if (text[index] === "\\") {
          index += 2;
          continue;
        }

        if (text[index] === quote) {
          index += 1;
          break;
        }

        index += 1;
      }

      continue;
    }

    if (char === "/" && next === "/") {
      let end = index + 2;

      while (end < text.length && text[end] !== "\n") {
        end += 1;
      }

      comments.push({ type: "line", text: text.slice(index + 2, end) });
      index = end;
      continue;
    }

    if (char === "/" && next === "*") {
      const end = text.indexOf("*/", index + 2);
      const stop = end === -1 ? text.length : end;

      comments.push({ type: "block", text: text.slice(index + 2, stop) });
      index = end === -1 ? text.length : end + 2;
      continue;
    }

    index += 1;
  }

  return comments;
}

/** Comment text split into trimmed lines with a block comment's leading star removed. */
export function commentLines(comment) {
  return comment.text
    .split("\n")
    .map((line) => line.replace(/^\s*\*+\s?/u, "").trim())
    .filter(Boolean);
}

export function stripUrls(text) {
  return String(text).replaceAll(/https?:\/\/[^\s)]+/giu, " ");
}
