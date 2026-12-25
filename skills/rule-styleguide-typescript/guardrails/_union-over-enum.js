/** Guardrail `ts-union-over-enum`: Union types over enum, with a reasoned const-enum waiver. */

const WAIVER = /(?:^|\/\/|\/\*)\s*rule-mcp-allow:\s*ts-union-over-enum\s*--\s*\S/u;

function hasWaiver(lines, index) {
  return WAIVER.test(lines[index] ?? "") || WAIVER.test(lines[index - 1] ?? "");
}

export const tsUnionOverEnum = {
  id: "ts-union-over-enum",
  label: "Union types over enum",
  description:
    "An enum emits runtime code and numeric enums reverse-map. A string union compiles to nothing and autocompletes the same; a const enum passes only with a reasoned rule-mcp-allow waiver on its declaration line or the line above.",
  check: (code, context) => {
    const { countedVerdict, stripLiterals, tsSkipResult } = context.helpers;

    const skip = tsSkipResult(code, context);

    if (skip) {
      return skip;
    }

    const sourceLines = String(code).split("\n");
    const codeLines = stripLiterals(code).split("\n");
    const hits = [];

    for (const [index, line] of codeLines.entries()) {
      const match = /^\s*(?:export\s+)?(const\s+)?enum\s+(\w+)/u.exec(line);

      if (!match) {
        continue;
      }

      if (match[1] && hasWaiver(sourceLines, index)) {
        continue;
      }

      hits.push(sourceLines[index].trim());
    }

    return countedVerdict(hits, {
      maxDetail: 10,
      trim: true,
      suggestion:
        "Use a string union, plus `as const` array and `typeof ARR[number]` when the values must be iterated. A const enum needs `// rule-mcp-allow: ts-union-over-enum -- <reason>` on its declaration line or the line above.",
    });
  },
};
