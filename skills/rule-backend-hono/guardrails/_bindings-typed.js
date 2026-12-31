/** Guardrail `hono-bindings-typed`: c.env bindings are typed, never any. */

import { isJsFile } from "./_backend-hono-source.js";

const ENV_ANY = /(?:c|context)\.env\.\w+\s+as\s+any\b/u;
const TYPE_ANY = /type\s+Env[\s\S]{0,240}?:\s*any\b/u;

export const honoBindingsTyped = {
  id: "hono-bindings-typed",
  label: "Hono bindings are typed",
  description: "Reading c.env as any discards the binding contract and hides runtime-specific types. Declare a typed Env Bindings object and pass it to Hono<{ Bindings: Env }>.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Hono application file, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (ENV_ANY.test(text)) detail.push("c.env binding read as any; declare a typed Env Bindings object");
    if (TYPE_ANY.test(text)) detail.push("Env binding declared with an any type; use the runtime binding type (D1Database, KVNamespace, ...)");
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Type the bindings (type Env = { Bindings: { DB: D1Database } }) and create new Hono<{ Bindings: Env }>().",
    };
  },
};
