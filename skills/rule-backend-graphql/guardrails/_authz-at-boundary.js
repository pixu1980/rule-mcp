/** Guardrail `graphql-authz-at-boundary`: authorization lives at the operation boundary. */

import { isJsFile } from "./_backend-graphql-source.js";

const ROLE_CHECK = /(?:ctx|context)\.user\.(?:role|permissions?)|\bisAdmin\b|hasPermission/iu;
const BOUNDARY = /requireUser|requireAuth|withAuth|authorize\s*\(|authGuard|@auth|directive/iu;

export const graphqlAuthzAtBoundary = {
  id: "graphql-authz-at-boundary",
  label: "Authorization wraps the operation boundary",
  description:
    "Role or permission checks scattered inside field logic hide the authorization contract. Wrap the operation at the resolver/service boundary and pass the trusted principal in context.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL resolver file, skipping" };
    }
    const text = String(code);
    if (!ROLE_CHECK.test(text)) return { pass: true, failCount: 0, detail: [] };
    if (BOUNDARY.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["role/permission check inside field logic; authorize at the operation/resolver boundary instead"],
      suggestion: "Move authorization into a boundary guard (requireUser/authorize) that wraps the operation and passes ctx.user.",
    };
  },
};
