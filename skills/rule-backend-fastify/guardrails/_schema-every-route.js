/** Guardrail `fastify-schema-every-route`: inline route registrations declare a schema. */

// Boundary: this rule covers inline route shorthand calls (fastify.get/post/...);
// the retained backlog id `fastify-route-schema` covers `.route({ ... })` objects.

import { callInner, isJsFile } from "./_backend-fastify-source.js";

const INLINE_ROUTE = /\b(?:fastify|app|server|instance)\.(?:get|post|put|patch|delete|head|options)\s*\(/gu;

export const fastifySchemaEveryRoute = {
  id: "fastify-schema-every-route",
  label: "Every inline route declares a schema",
  description: "A Fastify inline route without a schema loses request validation and response serialization speed. Declare the schema block on the route options.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Fastify route file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(INLINE_ROUTE)) {
      const openParen = (match.index ?? 0) + match[0].length - 1;
      const inner = callInner(text, openParen);
      if (!/\bschema\s*:/u.test(inner)) {
        detail.push(`inline route ${match[0].trim()} has no schema block; add request/response schema`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass { schema: { body, querystring, response } } to every inline route registration.",
    };
  },
};
