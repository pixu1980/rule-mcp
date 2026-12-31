/** File-scope and object-parsing helpers for the MongoDB guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isMongoLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-mongodb\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

function skipString(text, index) {
  const quote = text[index];
  let cursor = index + 1;
  while (cursor < text.length) {
    if (text[cursor] === "\\") {
      cursor += 2;
      continue;
    }
    if (text[cursor] === quote) return cursor + 1;
    cursor += 1;
  }
  return cursor;
}

/** Top-level property keys of the object literal starting at `openIndex` (`{`). */
export function objectKeys(text, openIndex) {
  if (text[openIndex] !== "{") return [];
  const keys = [];
  let depth = 0;
  let index = openIndex;
  while (index < text.length) {
    const char = text[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipString(text, index);
      continue;
    }
    if (char === "{" || char === "[" || char === "(") {
      depth += 1;
      index += 1;
      continue;
    }
    if (char === "}" || char === "]" || char === ")") {
      depth -= 1;
      index += 1;
      if (depth === 0) break;
      continue;
    }
    if (depth === 1) {
      const key = /^(?:["']?)([A-Za-z_$][\w$.-]*)(?:["']?)\s*:/u.exec(text.slice(index));
      if (key) {
        keys.push(key[1]);
        index += key[0].length;
        continue;
      }
    }
    index += 1;
  }
  return keys;
}

/** Inner text of the call whose opening parenthesis is at `openIndex`. */
export function callInner(text, openIndex) {
  let depth = 0;
  let index = openIndex;
  while (index < text.length) {
    const char = text[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipString(text, index);
      continue;
    }
    if (char === "(") depth += 1;
    if (char === ")") {
      depth -= 1;
      if (depth === 0) return text.slice(openIndex + 1, index);
    }
    index += 1;
  }
  return "";
}

/** Split call arguments at top-level commas. */
export function callArgs(inner) {
  const args = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < inner.length; index += 1) {
    const char = inner[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipString(inner, index) - 1;
      continue;
    }
    if (char === "{" || char === "[" || char === "(") depth += 1;
    if (char === "}" || char === "]" || char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      args.push(inner.slice(start, index).trim());
      start = index + 1;
    }
  }
  args.push(inner.slice(start).trim());
  return args.filter(Boolean);
}

export function firstObjectIndex(text) {
  return text.indexOf("{");
}

/** Keys of the object literal passed to the given method pattern. */
export function methodKeys(text, pattern) {
  const keys = [];
  for (const match of text.matchAll(pattern)) {
    const openParen = (match.index ?? 0) + match[0].length - 1;
    const inner = callInner(text, openParen);
    const openBrace = firstObjectIndex(inner);
    if (openBrace >= 0) keys.push(objectKeys(inner, openBrace));
  }
  return keys;
}
