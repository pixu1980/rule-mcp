/** Test-file detection and light source masking for the TDD guardrails. */

const TEST_FILE = /\.(?:test|spec)\.[cm]?[jt]sx?$/iu;

export function isTestFile(fileName) {
  return TEST_FILE.test(String(fileName ?? ""));
}

/** Replace comments and string contents with spaces, keeping offsets and delimiters. */
export function maskSource(code) {
  const text = String(code);
  const out = text.split("");
  let index = 0;

  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];

    if (char === "/" && next === "/") {
      while (index < text.length && text[index] !== "\n") {
        out[index] = " ";
        index += 1;
      }
      continue;
    }

    if (char === "/" && next === "*") {
      out[index] = " ";
      out[index + 1] = " ";
      index += 2;
      while (index < text.length && !(text[index] === "*" && text[index + 1] === "/")) {
        out[index] = text[index] === "\n" ? "\n" : " ";
        index += 1;
      }
      if (index < text.length) {
        out[index] = " ";
        out[index + 1] = " ";
        index += 2;
      }
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      const quote = char;
      index += 1;
      while (index < text.length) {
        if (text[index] === "\\") {
          out[index] = " ";
          out[index + 1] = " ";
          index += 2;
          continue;
        }
        if (text[index] === quote) {
          index += 1;
          break;
        }
        out[index] = text[index] === "\n" ? "\n" : " ";
        index += 1;
      }
      continue;
    }

    index += 1;
  }

  return out.join("");
}

/** Comments stripped but strings preserved (for literal and import patterns). */
export function stripCommentsOnly(code) {
  const text = String(code);
  const masked = maskSource(text);
  const out = text.split("");

  for (let index = 0; index < text.length; index += 1) {
    const inString = text[index] === '"' || text[index] === "'" || text[index] === "`";
    if (masked[index] === " " && text[index] === "/" && !inString) {
      out[index] = " ";
    }
  }
  return out.join("");
}

function matching(masked, open, opener, closer) {
  let depth = 0;
  for (let index = open; index < masked.length; index += 1) {
    if (masked[index] === opener) depth += 1;
    if (masked[index] === closer) {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

/** The argument slice and body text of every it()/test() call. */
export function testBodies(code) {
  const text = String(code);
  const masked = maskSource(text);
  const call = /\b(?:it|test)(?:\.[A-Za-z]+)*\s*\(/gu;
  const bodies = [];

  for (const match of masked.matchAll(call)) {
    const open = match.index + match[0].length - 1;
    const close = matching(masked, open, "(", ")");
    if (close === -1) continue;

    const args = text.slice(open + 1, close);
    const argsMask = masked.slice(open + 1, close);
    const arrow = argsMask.indexOf("=>");

    if (arrow === -1) continue;
    const afterArrow = argsMask.indexOf("{", arrow);
    if (afterArrow !== -1 && argsMask.slice(arrow + 2, afterArrow).trim() === "") {
      const bodyEnd = matching(argsMask, afterArrow, "{", "}");
      bodies.push(args.slice(afterArrow + 1, bodyEnd === -1 ? args.length : bodyEnd));
    } else {
      bodies.push(args.slice(arrow + 2));
    }
  }

  return bodies;
}
