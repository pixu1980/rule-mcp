/** Guardrail `dockerignore-hardening`: `.dockerignore` keeps secrets and build residue out. */

import { isDockerignore } from "./_docker-source.js";

const REQUIRED = ["node_modules", "dist", "coverage", ".git", ".env"];

export const dockerignoreHardening = {
  id: "dockerignore-hardening",
  label: "Hardened .dockerignore",
  description: "A weak .dockerignore ships node_modules, build residue, git metadata or .env files into the build context. Exclude them and keep !.env.example.",
  check: (code, context) => {
    if (!isDockerignore(context?.fileName)) {
      return { pass: true, note: "Not a .dockerignore file, skipping" };
    }
    const text = String(code);
    const missing = REQUIRED.filter((pattern) => !text.split("\n").some((line) => line.trim().replace(/^\//u, "").includes(pattern)));
    if (!text.includes("!.env.example")) missing.push("!.env.example");
    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((pattern) => `missing .dockerignore pattern: ${pattern}`),
      suggestion: "Add node_modules/, dist/, coverage/, .git/, .env* and !.env.example to .dockerignore.",
    };
  },
};
