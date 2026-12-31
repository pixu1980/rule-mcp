/** Guardrail `mongodb-embed-vs-reference`: growing collections are references, not embeds. */

import { isJsFile } from "./_data-mongodb-source.js";

const UNBOUNDED_EMBED = /\b(orders|events|logs|messages|posts|items|activities|payments|comments)\s*:\s*\[/gu;

export const mongodbEmbedVsReference = {
  id: "mongodb-embed-vs-reference",
  label: "Embed what is read together, reference what grows",
  description:
    "Embedding an unbounded one-to-many collection inside a document makes the parent grow without limit. Reference the child documents and embed only bounded one-to-one or one-to-few data.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a MongoDB script, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(UNBOUNDED_EMBED)) {
      detail.push(`embedded unbounded array "${match[1]}" belongs in its own collection referenced by id`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Model the growing collection as its own documents with a parent reference; embed only bounded documents.",
    };
  },
};
