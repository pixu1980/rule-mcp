/** Guardrail `readme-no-fabricated-numbers`: a numeric claim names its source. */

import { isReadmeFile, withoutFences } from "./_readme-doc.js";

const CLAIM = /\b\d[\d,]*(?:\.\d+)?\s*(?:times|ms|s|kb|mb|gb|bytes?|words?|seconds?|minutes?|hours?)\b|\b\d[\d,]*(?:\.\d+)?%|\b\d+(?:\.\d+)?x\b/iu;
const SOURCE = /\[[^\]]*\]\([^)]*\)|<https?:\/\/[^>]+>|https?:\/\/|\[\^[^\]]+\]|\b(?:source|sources|benchmark|benchmarks|measured|measurement|per|see|based\s+on)\b/iu;

export const readmeNoFabricatedNumbers = {
  id: "readme-no-fabricated-numbers",
  label: "README numeric claims state their source",
  description:
    "A number with no source is a fabricated claim waiting to be quoted. Benchmarks, sizes and counts need a link or a stated measurement beside them; code blocks are exempt.",
  check: (code, context) => {
    if (!isReadmeFile(context?.fileName)) {
      return { pass: true, note: "Not a README, skipping" };
    }

    const detail = [];

    for (const line of withoutFences(code).split("\n")) {
      const prose = line.replaceAll(/`[^`]*`/gu, "");
      const claim = CLAIM.exec(prose);

      if (claim && !SOURCE.test(prose)) {
        detail.push(`numeric claim with no stated source: ${line.trim()}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Link the measurement or name the source beside the number; remove any number you cannot source.",
    };
  },
};
