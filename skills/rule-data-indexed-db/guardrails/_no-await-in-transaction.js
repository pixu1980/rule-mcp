/** Guardrail `idb-no-await-in-transaction`: no awaited non-IDB work inside a transaction. */

import { isJsFile } from "./_data-indexed-db-source.js";

const TX_OPEN = /\.transaction\s*\(/u;
const TX_END = /\.(?:done|complete|abort)\b|txDone|transactionDone/u;
const AWK = /await\s+(?!tx\.(?:done|complete|abort)\b|new\s+Promise\b|Promise\.|idbRequest\b|request\b)([\w$.]+)/gu;

export const idbNoAwaitInTransaction = {
  id: "idb-no-await-in-transaction",
  label: "No awaited work inside an IndexedDB transaction",
  description:
    "An IndexedDB transaction auto-commits when the event loop yields. Awaiting a fetch or other non-IDB promise inside an open transaction makes the next request throw TransactionInactiveError.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an IndexedDB script, skipping" };
    }
    let open = false;
    const detail = [];
    for (const line of String(code).split("\n")) {
      if (TX_OPEN.test(line)) open = true;
      if (open) {
        for (const match of line.matchAll(AWK)) {
          detail.push(`await ${match[1]} runs inside an open IndexedDB transaction; do network work before or after the transaction`);
        }
      }
      if (TX_END.test(line)) open = false;
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Keep transactions synchronous over IDB requests; fetch data before opening the transaction and await tx.done after writes.",
    };
  },
};
