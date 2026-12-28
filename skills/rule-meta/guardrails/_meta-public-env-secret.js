/** Guardrail `meta-public-env-secret`: a secret never uses a public env prefix. */

import { isJsFile } from "./_meta-source.js";

const PUBLIC_SECRET = /\b(?:NEXT_PUBLIC|VITE|PUBLIC|NUXT_PUBLIC|ASTRO_PUBLIC|REACT_APP)_[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|PRIVATE|API_KEY)[A-Z0-9_]*\b/iu;

export const metaPublicEnvSecret = {
  id: "meta-public-env-secret",
  label: "Secrets never use public env prefixes",
  description: "A public env prefix ships the value to the browser; a secret behind it is public.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a meta code file, skipping" };
    const match = PUBLIC_SECRET.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`public env variable ${match[0]} exposes a secret to the client (meta-public-env-secret)`],
      suggestion: "Keep secrets in server-only env variables without a public prefix.",
    };
  },
};
