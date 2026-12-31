/** Guardrail `mongo-projection`: reads project the fields they use. */

import { callArgs, callInner, isJsFile } from "./_data-mongodb-source.js";

const FIND_CALL = /\.(?:find|findOne)\s*\(/gu;

export const mongoProjection = {
  id: "mongo-projection",
  label: "Reads use a projection",
  description: "A query without a projection transfers and decodes every field of every matched document. Name the fields the caller needs.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a MongoDB script, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(FIND_CALL)) {
      const openParen = (match.index ?? 0) + match[0].length - 1;
      const inner = callInner(text, openParen);
      const args = callArgs(inner);
      let close = openParen + 1;
      let depth = 1;
      while (close < text.length && depth > 0) {
        if (text[close] === "(") depth += 1;
        if (text[close] === ")") depth -= 1;
        close += 1;
      }
      const chained = /^\s*\.project\s*\(/u.test(text.slice(close));
      if (args.length < 2 && !chained) {
        detail.push(`${match[0].startsWith(".findOne") ? "findOne" : "find"} returns whole documents with no projection`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass a projection object as the second argument (for example { name: 1, _id: 0 }) or chain .project().",
    };
  },
};
