/** Guardrail `docker-no-build-secrets`: secrets do not bake into image layers. */

import { isDockerfile } from "./_docker-source.js";

const SECRET_ENV = /^\s*(?:ENV|ARG)\s+([A-Z0-9_]*(?:TOKEN|SECRET|PASSWORD|PASSWD|API_KEY|PRIVATE_KEY)[A-Z0-9_]*)(?:=|\s+)(\S+)/gimu;
const COPY_ENV = /^\s*(?:COPY|ADD)\s+[^\n]*\.env(?:\s|$)/gimu;

export const dockerNoBuildSecrets = {
  id: "docker-no-build-secrets",
  label: "No build secrets baked into the image",
  description: "Secrets belong in runtime configuration or build-time secret mounts. A literal token in ENV/ARG or a copied .env bakes the secret into image history.",
  check: (code, context) => {
    if (!isDockerfile(context?.fileName)) {
      return { pass: true, note: "Not a Dockerfile, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(SECRET_ENV)) {
      if (!/^\$\{[^}]+\}$/u.test(match[2])) {
        detail.push(`secret literal in ${match[0].trim().split(/\s+/u)[0]} ${match[1]}`);
      }
    }
    for (const match of text.matchAll(COPY_ENV)) {
      detail.push(`.env copied into the image: ${match[0].trim()}`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass secrets at runtime or through RUN --mount=type=secret; never ENV a literal or COPY .env.",
    };
  },
};
