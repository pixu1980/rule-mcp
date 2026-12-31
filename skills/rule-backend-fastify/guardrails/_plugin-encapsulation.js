/** Guardrail `fastify-plugin-encapsulation`: shared decorators stay inside fastify-plugin. */

import { isJsFile } from "./_backend-fastify-source.js";

const DECORATE = /\.decorate\s*\(/gu;
const PLUGIN = /fastify-plugin|\bfp\s*\(/iu;

export const fastifyPluginEncapsulation = {
  id: "fastify-plugin-encapsulation",
  label: "Shared decorators stay in fastify-plugin",
  description:
    "Fastify encapsulates plugins by default; shared state and decorators must sit inside a fastify-plugin wrapper so they reach sibling plugins instead of leaking or disappearing.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Fastify plugin file, skipping" };
    }
    const text = String(code);
    const decorates = [...text.matchAll(DECORATE)];
    if (decorates.length === 0) return { pass: true, failCount: 0, detail: [] };
    if (PLUGIN.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: decorates.length,
      detail: ["shared decorator added outside fastify-plugin; encapsulation breaks sibling plugins"],
      suggestion: 'Wrap shared decorators in fastify-plugin (import fp from "fastify-plugin"; export default fp(async (fastify) => ...)).',
    };
  },
};
