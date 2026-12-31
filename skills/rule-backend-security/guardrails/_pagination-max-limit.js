/** Guardrail `pagination-max-limit` (backlog): pagination limits have a maximum cap. */

import { isJsFile } from "./_backend-security-source.js";

const USER_LIMIT = /(?:req|request)\.query\.(?:limit|pageSize|per_page|page_size)/u;
const CAP = /Math\.min\s*\(|MAX_[A-Z_]+|\bmaxLimit\b|\bclamp\s*\(/u;

export const paginationMaxLimit = {
  id: "pagination-max-limit",
  label: "Pagination limits are capped",
  description: "A client-supplied limit with no maximum lets a single request read the whole table. Clamp it to a server maximum.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!USER_LIMIT.test(text) || CAP.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["pagination limit from query has no maximum cap"],
      suggestion: "Clamp the limit with Math.min(Number(req.query.limit) || 20, 100) or a MAX_PAGE_SIZE constant.",
    };
  },
};
