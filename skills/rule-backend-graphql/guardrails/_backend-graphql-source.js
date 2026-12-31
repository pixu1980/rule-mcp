/** File-scope helpers for the GraphQL guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isSdlFile(fileName) {
  return /\.(?:graphql|gql)$/iu.test(String(fileName ?? ""));
}

export function isGraphqlLeaf(fileName) {
  return /(?:^|\/)skills\/rule-backend-graphql\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

/** Inner text of the call whose opening parenthesis is at `openIndex`. */
export function callInner(text, openIndex) {
  let depth = 0;
  let index = openIndex;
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
    if (char === "(") depth += 1;
    if (char === ")") {
      depth -= 1;
      if (depth === 0) return text.slice(openIndex + 1, index);
    }
    index += 1;
  }
  return "";
}
