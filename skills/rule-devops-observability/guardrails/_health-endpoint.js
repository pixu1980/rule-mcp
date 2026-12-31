/** Guardrail `obs-health-endpoint`: routed HTTP services expose health or readiness endpoints. */

import { isJsFile } from "./_observability-source.js";

const ROUTE = /\b(?:app|router|server)\.(?:get|post|put|patch|delete|all|route)\s*\(\s*["']([^"']+)["']/gu;
const HEALTH = /^\/(?:health|healthz|ready|readyz|livez)(?:\/|$)/iu;

export const obsHealthEndpoint = {
  id: "obs-health-endpoint",
  label: "HTTP services expose a health endpoint",
  description: "A routed service needs a health or readiness endpoint so orchestration can tell a hung container from a working one.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const routes = [...String(code).matchAll(ROUTE)].map((match) => match[1]);
    if (routes.length === 0) {
      return { pass: true, note: "No HTTP routes, skipping" };
    }
    if (routes.some((route) => HEALTH.test(route))) {
      return { pass: true, note: "Health endpoint present" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["routed service has no health or readiness endpoint"],
      suggestion: "Add a /health or /ready route that checks dependency availability and safe startup.",
    };
  },
};
