/** Guardrail `gql-batching-limit` (retained backlog): DataLoader batch sizes are capped. */

// Boundary: the core `graphql-no-n-plus-one` requires batching/DataLoader to
// exist; this retained backlog id bounds the DataLoader batch size.

import { callInner, isJsFile } from "./_backend-graphql-source.js";

const LOADER = /DataLoader\s*\(/gu;

export const gqlBatchingLimit = {
  id: "gql-batching-limit",
  label: "DataLoader batches are bounded",
  description: "A DataLoader with no maxBatchSize can batch an unbounded list of keys into one query. Cap the batch size.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL loader file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(LOADER)) {
      const openParen = (match.index ?? 0) + match[0].length - 1;
      const inner = callInner(text, openParen);
      if (!/\bmaxBatchSize\b/u.test(inner)) {
        detail.push("DataLoader has no maxBatchSize cap (gql-batching-limit)");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass { maxBatchSize: 100 } (or a workload-appropriate bound) to every DataLoader.",
    };
  },
};
