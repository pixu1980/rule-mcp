/** Guardrail `fastify-heading-names-framework`: Fastify headings never name another framework. */

import { isFastifyLeaf } from "./_backend-fastify-source.js";

const OTHER_FRAMEWORK = /\b(NestJS|Express|Hono|Koa|Next\.js|React|Vue|Svelte|Django|Flask|Laravel|Rails)\b/iu;

export const fastifyHeadingNamesFramework = {
  id: "fastify-heading-names-framework",
  label: "Headings name Fastify, not a sibling framework",
  description: "A copy-pasted heading naming another framework misleads the section list. Headings in the Fastify leaf name Fastify.",
  check: (code, context) => {
    if (!isFastifyLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Fastify leaf, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (const line of lines) {
      const heading = /^#{1,3}\s+(.+)$/u.exec(line);
      if (!heading) continue;
      const match = OTHER_FRAMEWORK.exec(heading[1]);
      if (match) {
        detail.push(`heading "${heading[1]}" names another framework (${match[1]}); use Fastify`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: 'Rename the heading to Fastify (for example "Fastify Testing").',
    };
  },
};
