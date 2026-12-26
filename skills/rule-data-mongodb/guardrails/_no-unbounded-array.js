/** Guardrail `mongodb-no-unbounded-array`: array updates carry a bound and growing arrays are references. */

import { isJsFile } from "./_data-mongodb-source.js";

const GROWS_FOREVER = /grows?\s+(?:forever|without\s+(?:a\s+)?bound|unbounded)|unbounded\s+array/iu;

export const mongodbNoUnboundedArray = {
  id: "mongodb-no-unbounded-array",
  label: "No unbounded array growth",
  description:
    "A MongoDB document is capped at 16MB, and an unbounded $push or schema array grows until updates fail or reads copy huge arrays. Cap updates with $slice or move the collection to its own documents.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a MongoDB script, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (GROWS_FOREVER.test(text)) {
      detail.push("unbounded array declared to grow forever; use a reference or cap it with $slice");
    }
    for (const line of text.split("\n")) {
      if (/\$push\s*:/u.test(line) && !/\$slice\b/u.test(line)) {
        detail.push("$push into an array has no $slice bound; cap the array or use a separate collection");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Cap $push updates with $slice (or $each + $slice) and model unbounded collections as separate documents.",
    };
  },
};
