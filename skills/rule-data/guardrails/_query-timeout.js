/** Guardrail `query-timeout`: a query carries a timeout bound. */

import { isJsFile } from "./_data-source.js";

const QUERY = /\b(?:db|pool|client|connection)\.query\s*\(/u;
const TIMEOUT = /\b(?:timeout|statement_timeout|deadline)\b|\bsignal\s*:|AbortSignal/u;

export const dataQueryTimeout = {
  id: "query-timeout",
  label: "Queries carry a timeout bound",
  description: "A query with no timeout can hold a connection forever; bound it.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a data code file, skipping" };
    }
    const text = String(code);
    if (!QUERY.test(text) || TIMEOUT.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["query has no timeout or deadline bound (query-timeout)"],
      suggestion: "Pass a timeout or statement_timeout to the query.",
    };
  },
};
