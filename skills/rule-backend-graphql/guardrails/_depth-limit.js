/** Guardrail `gql-depth-limit` (retained backlog): the server enforces a depth limit. */

// Boundary: the core `graphql-query-complexity-limit` accepts any cost/depth
// cap; this retained backlog id specifically requires a depth limit.

import { isJsFile } from "./_backend-graphql-source.js";

const SERVER = /new\s+ApolloServer\s*\(|createYoga\s*\(|\bApolloServer\s*\(|graphqlHTTP\s*\(/u;
const DEPTH = /depthLimit|maxDepth|depth-limit|graphql-depth-limit|useDepthLimit/iu;

export const gqlDepthLimit = {
  id: "gql-depth-limit",
  label: "GraphQL depth limit is configured",
  description: "A depth limit bounds nested selection sets even when a cost limit is present; configure depthLimit on the server or gateway.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL server file, skipping" };
    }
    const text = String(code);
    if (!SERVER.test(text) || DEPTH.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["GraphQL server has no depth limit (gql-depth-limit)"],
      suggestion: "Add depthLimit(10) to validationRules or useDepthLimit to server plugins.",
    };
  },
};
