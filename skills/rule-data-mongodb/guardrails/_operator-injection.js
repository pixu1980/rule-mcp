/** Guardrail `mongodb-operator-injection`: filters are typed, never concatenated or raw request objects. */

import { isJsFile } from "./_data-mongodb-source.js";

const WHERE_INJECTION = /\$where\s*:\s*[^,}]*?(?:\+|`[^`]*\$\{|[A-Za-z_$][\w$]*\s*\+)/u;
const RAW_FILTER = /\.find(?:One)?\s*\(\s*(?:req|request|ctx\.request)\.(?:query|body|params)\b/u;

export const mongodbOperatorInjection = {
  id: "mongodb-operator-injection",
  label: "No MongoDB operator injection",
  description:
    "A filter built by string concatenation or from a raw request object lets clients supply operators such as $ne or $gt and bypass the intended predicate. Build typed filters from validated fields.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a MongoDB script, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (WHERE_INJECTION.test(text)) {
      detail.push("$where filter is built by string concatenation; operator injection and server-side script risk");
    }
    if (RAW_FILTER.test(text)) {
      detail.push("find filter comes from a raw request object; operators can be injected through the query");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Validate and coerce each field (for example String(email)) and pass a plain typed filter object, never a raw request object or concatenated $where.",
    };
  },
};
