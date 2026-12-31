/** Guardrail `mongo-esr-index`: compound indexes follow equality-sort-range order. */

import { callInner, isJsFile } from "./_data-mongodb-source.js";

const RANGE = /\$(?:gt|gte|lt|lte)\b/u;

function topSegments(text) {
  const open = text.indexOf("{");
  if (open < 0) return [];
  const segments = [];
  let depth = 0;
  let start = open + 1;
  let index = open + 1;
  let quote = "";
  while (index < text.length) {
    const char = text[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = "";
      index += 1;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "{" || char === "[" || char === "(") depth += 1;
    if (char === "}" || char === "]" || char === ")") {
      if (depth === 0) {
        segments.push(text.slice(start, index));
        break;
      }
      depth -= 1;
    }
    if (char === "," && depth === 0) {
      segments.push(text.slice(start, index));
      start = index + 1;
    }
    index += 1;
  }
  return segments
    .map((segment) => /^([A-Za-z_$][\w$.-]*|["'][^"']+["'])\s*:\s*([\s\S]*)$/u.exec(segment.trim()))
    .filter(Boolean)
    .map((match) => ({ key: match[1].replaceAll(/["']/gu, ""), value: match[2] }));
}

function firstObject(text, pattern) {
  for (const match of text.matchAll(pattern)) {
    const openParen = (match.index ?? 0) + match[0].length - 1;
    const inner = callInner(text, openParen);
    const entries = topSegments(inner);
    if (entries.length > 0) return { entries, keys: entries.map((entry) => entry.key) };
  }
  return { entries: [], keys: [] };
}

export const mongoEsrIndex = {
  id: "mongo-esr-index",
  label: "Compound indexes use equality-sort-range order",
  description:
    "A compound index serves a query in equality-then-sort-then-range order. Putting a range or sort field ahead of an equality field stops the index from covering the later stages.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a MongoDB script, skipping" };
    }
    const text = String(code);
    const query = firstObject(text, /\.find(?:One)?\s*\(/gu);
    if (query.keys.length === 0) return { pass: true, failCount: 0, detail: [] };
    const sort = firstObject(text, /\.sort\s*\(/gu);
    const index = firstObject(text, /\.createIndex\s*\(/gu);
    if (index.keys.length === 0) return { pass: true, failCount: 0, detail: [] };
    const equality = query.entries.filter((entry) => !RANGE.test(entry.value)).map((entry) => entry.key);
    const range = query.entries.filter((entry) => RANGE.test(entry.value)).map((entry) => entry.key);
    const expected = [...equality, ...sort.keys, ...range];
    if (expected.length < 2) return { pass: true, failCount: 0, detail: [] };
    let cursor = -1;
    let ordered = true;
    for (const key of expected) {
      const position = index.keys.indexOf(key);
      if (position <= cursor) {
        ordered = false;
        break;
      }
      cursor = position;
    }
    return {
      pass: ordered,
      failCount: ordered ? 0 : 1,
      detail: ordered ? [] : [`compound index (${index.keys.join(", ")}) does not follow equality-sort-range order (${expected.join(", ")})`],
      suggestion: "Order the compound index equality keys first, then the sort key, then the range key.",
    };
  },
};
