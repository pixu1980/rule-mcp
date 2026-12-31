/** The rules rule-backend-graphql owns, in canonical order. */
import { graphqlAuthzAtBoundary } from "./_authz-at-boundary.js";
import { gqlAuthzEdgesNodes } from "./_authz-edges-nodes.js";
import { gqlBatchingLimit } from "./_batching-limit.js";
import { gqlDepthLimit } from "./_depth-limit.js";
import { gqlIntrospectionProd } from "./_introspection-prod.js";
import { graphqlNoNPlusOne } from "./_no-n-plus-one.js";
import { graphqlOwnerNamed } from "./_owner-named.js";
import { gqlPagination } from "./_pagination.js";
import { graphqlQueryComplexityLimit } from "./_query-complexity-limit.js";

export const GUARDRAILS = [
  graphqlNoNPlusOne,
  graphqlAuthzAtBoundary,
  graphqlQueryComplexityLimit,
  graphqlOwnerNamed,
  gqlDepthLimit,
  gqlIntrospectionProd,
  gqlBatchingLimit,
  gqlPagination,
  gqlAuthzEdgesNodes,
];
