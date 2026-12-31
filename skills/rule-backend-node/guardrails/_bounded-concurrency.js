/** Guardrail `bounded-concurrency` (backlog): fan-out uses a concurrency limit. */

import { isJsFile } from "./_backend-node-source.js";

const UNBOUNDED = /Promise\.all\s*\([\s\S]{0,120}?\.map\s*\(/u;
const LIMIT = /runWithLimit|pLimit|p-limit|semaphore|concurrency|bounded/i;

export const boundedConcurrency = {
  id: "bounded-concurrency",
  label: "Fan-out concurrency is bounded",
  description: "Promise.all over an unbounded map starts every task at once. Use a bounded concurrency limiter (runWithLimit, p-limit, a semaphore).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node source file, skipping" };
    }
    const text = String(code);
    if (!UNBOUNDED.test(text) || LIMIT.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["unbounded Promise.all over a map; bound the concurrency"],
      suggestion: "Replace Promise.all(map) with a limiter such as runWithLimit(tasks, limit, fn) or pLimit(limit).",
    };
  },
};
