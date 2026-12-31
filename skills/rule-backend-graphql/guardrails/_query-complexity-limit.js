/** Guardrail `graphql-query-complexity-limit`: the server caps query cost or depth. */

// Boundary: this core rule requires any complexity/cost/depth cap; the
// retained backlog `gql-depth-limit` specifically requires a depth limit.

import { isJsFile } from "./_backend-graphql-source.js";

const SERVER = /new\s+ApolloServer\s*\(|createYoga\s*\(|\bApolloServer\s*\(|graphqlHTTP\s*\(/u;
const CAP = /depthLimit|maxDepth|depth-limit|costLimit|maxCost|complexity|queryComplexity|graphql-cost-limit/iu;

export const graphqlQueryComplexityLimit = {
  id: "graphql-query-complexity-limit",
  label: "GraphQL queries are cost-capped",
  description: "A GraphQL server without a depth or complexity limit lets one query exhaust the process. Configure a query cost/depth cap in validationRules or plugins.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL server file, skipping" };
    }
    const text = String(code);
    if (!SERVER.test(text) || CAP.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["GraphQL server has no query complexity or depth limit"],
      suggestion: "Add depthLimit and/or costLimit validation rules to the server configuration.",
    };
  },
};
