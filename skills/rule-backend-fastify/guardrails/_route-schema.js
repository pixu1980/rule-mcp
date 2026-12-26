/** Guardrail `fastify-route-schema` (retained backlog): fastify.route objects declare a schema. */

// Boundary: retained backlog id covering `.route({ ... })` objects; the core
// `fastify-schema-every-route` rule covers inline route shorthand methods.

import { callInner, isJsFile } from "./_backend-fastify-source.js";

const ROUTE_OBJECT = /\.route\s*\(/gu;

export const fastifyRouteSchema = {
  id: "fastify-route-schema",
  label: "Route objects declare a schema",
  description: "A fastify.route({ ... }) registration without a schema block skips validation and serialization. Add the schema object to the route declaration.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Fastify route file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(ROUTE_OBJECT)) {
      const openParen = (match.index ?? 0) + match[0].length - 1;
      const inner = callInner(text, openParen);
      if (!/\bschema\s*:/u.test(inner)) {
        detail.push("fastify.route declaration has no schema block");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add schema: { body, querystring, params, response } to the fastify.route object.",
    };
  },
};
