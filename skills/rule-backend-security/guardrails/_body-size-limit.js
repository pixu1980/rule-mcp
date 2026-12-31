/** Guardrail `body-size-limit` (backlog): body parsers declare a size limit. */

import { isJsFile } from "./_backend-security-source.js";

const PARSER = /\b(?:express|bodyParser)\.(?:json|urlencoded)\s*\(([^)]*)\)/gu;

export const bodySizeLimit = {
  id: "body-size-limit",
  label: "Request body parsers set a size limit",
  description: "A body parser with no limit accepts arbitrarily large payloads. Set an explicit limit such as 1mb.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(PARSER)) {
      if (!/\blimit\s*:/u.test(match[1])) detail.push("body parser has no size limit");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: 'Pass { limit: "1mb" } (or a workload-appropriate bound) to express.json/urlencoded.',
    };
  },
};
