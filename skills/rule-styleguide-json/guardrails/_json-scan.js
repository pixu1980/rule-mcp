/** Scanner helpers for JSON/JSONC comments, strings and trailing commas. */

/** 1-based line number for an offset in the source text. */
export function lineOf(text, index) {
  return String(text).slice(0, index).split("\n").length;
}

/** Comment spans outside JSON strings. */
export function commentSpans(code) {
  const text = String(code);
  const spans = [];
  let inString = false;
  let escaped = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"' || char === "\n") {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === "/" && text[index + 1] === "/") {
      const end = text.indexOf("\n", index + 2);
      const stop = end === -1 ? text.length : end;

      spans.push({ start: index, end: stop, kind: "line" });
      index = stop - 1;
      continue;
    }

    if (char === "/" && text[index + 1] === "*") {
      const end = text.indexOf("*/", index + 2);
      const stop = end === -1 ? text.length : end + 2;

      spans.push({ start: index, end: stop, kind: "block" });
      index = stop - 1;
    }
  }

  return spans;
}

/** Strip comments while preserving line numbers and string contents. */
export function stripComments(code) {
  const text = String(code);
  const chars = [...text];

  for (const span of commentSpans(text)) {
    for (let index = span.start; index < span.end; index += 1) {
      if (chars[index] !== "\n") {
        chars[index] = " ";
      }
    }
  }

  return chars.join("");
}

/** Mask strings and comments so structural punctuation can be scanned. */
export function maskStringsAndComments(code) {
  const chars = [...stripComments(code)];
  let inString = false;
  let escaped = false;

  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];

    if (inString) {
      if (escaped) {
        escaped = false;
        chars[index] = "x";
      } else if (char === "\\") {
        escaped = true;
        chars[index] = "x";
      } else if (char === '"') {
        inString = false;
        chars[index] = "x";
      } else if (char !== "\n") {
        chars[index] = "x";
      }
    } else if (char === '"') {
      inString = true;
      chars[index] = "x";
    }
  }

  return chars.join("");
}

/** Offsets of commas that are followed only by whitespace or a closing delimiter. */
export function trailingCommaIndices(code) {
  const masked = maskStringsAndComments(code);
  const indices = [];

  for (let index = 0; index < masked.length; index += 1) {
    if (masked[index] !== ",") {
      continue;
    }

    let next = index + 1;

    while (next < masked.length && /\s/u.test(masked[next])) {
      next += 1;
    }

    if (masked[next] === "}" || masked[next] === "]") {
      indices.push(index);
    }
  }

  return indices;
}
