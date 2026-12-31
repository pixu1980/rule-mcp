/** Guardrail `gql-pagination` (retained backlog): SDL list fields paginate. */

import { isSdlFile } from "./_backend-graphql-source.js";

const LIST_FIELD = /^\s*([A-Za-z_]\w*)\s*(?:\(([^)]*)\))?\s*:\s*\[[^\]]+\]!?\s*$/gmu;
const PAGINATION_ARG = /\b(?:first|last|limit|take|page|after|before|cursor|offset|skip)\s*:/iu;

export const gqlPagination = {
  id: "gql-pagination",
  label: "List fields declare pagination",
  description: "An SDL list field without pagination arguments returns an unbounded array. Use a connection with first/after or a limit/page argument.",
  check: (code, context) => {
    if (!isSdlFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL SDL file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(LIST_FIELD)) {
      const args = match[2] ?? "";
      if (!PAGINATION_ARG.test(args)) {
        detail.push(`list field "${match[1]}" exposes no pagination arguments (gql-pagination)`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use a Connection type with first/after arguments or add limit/page arguments to the list field.",
    };
  },
};
