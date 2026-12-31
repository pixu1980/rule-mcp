/** Guardrail `gql-introspection-prod` (retained backlog): introspection is not enabled in production. */

import { isJsFile } from "./_backend-graphql-source.js";

const INTROSPECTION_TRUE = /\bintrospection\s*:\s*true\b/iu;

export const gqlIntrospectionProd = {
  id: "gql-introspection-prod",
  label: "Introspection is off in production",
  description: "Introspection in production exposes the full schema to anyone. Disable it or gate it behind a non-production environment check.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL server file, skipping" };
    }
    if (!INTROSPECTION_TRUE.test(String(code))) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["introspection: true exposes the schema in production"],
      suggestion: 'Set introspection: process.env.NODE_ENV !== "production" or disable it in production.',
    };
  },
};
