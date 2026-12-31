/** Guardrail `gql-authz-edges-nodes` (retained backlog): nested edge/node resolvers carry an auth guard. */

// Boundary: the core `graphql-authz-at-boundary` rejects role checks buried in
// fields and requires a boundary wrapper; this retained backlog id requires
// explicit authorization on nested edge/node resolvers too.

import { isJsFile } from "./_backend-graphql-source.js";

const TYPE_BLOCK = /\b[A-Z][A-Za-z0-9_]*\s*:\s*\{/u;
const AUTH = /requireUser|requireOwner|requireAuth|authorize\s*\(|authGuard|ctx\.user|context\.user|\bpermission/iu;

export const gqlAuthzEdgesNodes = {
  id: "gql-authz-edges-nodes",
  label: "Nested edge/node resolvers check authorization",
  description: "Nested edge/node resolvers must not assume the parent check covers every relationship; add an explicit authorization guard.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL resolver file, skipping" };
    }
    const text = String(code);
    if (!TYPE_BLOCK.test(text) || AUTH.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["nested edge/node resolver has no authorization guard (gql-authz-edges-nodes)"],
      suggestion: "Wrap nested field resolvers with a guard (requireOwner/requireUser/authorize) that checks the principal and parent relationship.",
    };
  },
};
