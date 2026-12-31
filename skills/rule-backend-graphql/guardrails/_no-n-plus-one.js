/** Guardrail `graphql-no-n-plus-one`: resolvers batch instead of querying per parent. */

import { isJsFile } from "./_backend-graphql-source.js";

const PER_PARENT = /\.map\s*\(\s*(?:async\s*)?\([^)]*\)\s*=>[\s\S]{0,300}?(?:ctx\.db\.|context\.db\.|prisma\.|\.findUnique\(|\.findFirst\(|\.query\()/gu;
const BATCH = /DataLoader|loaders?\.\w+\.load|\.load\s*\(|batch/iu;

export const graphqlNoNPlusOne = {
  id: "graphql-no-n-plus-one",
  label: "Resolvers prevent N+1 queries",
  description: "A resolver that queries per parent item in a map multiplies database round trips. Use a request-scoped DataLoader or batch query.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a GraphQL resolver file, skipping" };
    }
    const text = String(code);
    if (!PER_PARENT.test(text)) return { pass: true, failCount: 0, detail: [] };
    PER_PARENT.lastIndex = 0;
    if (BATCH.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["resolver queries per parent item in a map with no DataLoader/batching (N+1)"],
      suggestion: "Batch repeated lookups through a request-scoped DataLoader (ctx.loaders.user.load(id)) or a single IN query.",
    };
  },
};
