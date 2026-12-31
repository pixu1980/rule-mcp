/** Guardrail `vite-no-public-secret`: no secret carries the VITE_ prefix. */

/** Prose and docs may quote examples. */
const DOCUMENT = /\.(?:md|mdx|txt)$/iu;

/** A VITE_ name whose suffix looks like a credential. */
const PUBLIC_SECRET = /\bVITE_(?:[A-Z0-9_]*_)?(?:SECRET|TOKEN|PASSWORD|KEY)\b/giu;

export const viteNoPublicSecret = {
  id: "vite-no-public-secret",
  label: "No secret VITE_ variable",
  description: "Every variable prefixed with VITE_ is statically replaced and bundled into the client. A secret-looking name under that prefix is public in the built code.",
  check: (code, context) => {
    if (DOCUMENT.test(String(context?.fileName ?? ""))) {
      return { pass: true, note: "Not a runtime file, skipping" };
    }

    const names = [...new Set([...String(code).matchAll(PUBLIC_SECRET)].map((match) => match[0]))];

    return {
      pass: names.length === 0,
      failCount: names.length,
      detail: names.map((name) => `${name} is bundled into the client`),
      suggestion: "Remove the VITE_ prefix and keep the value on the server; only public values may use the VITE_ prefix.",
    };
  },
};
