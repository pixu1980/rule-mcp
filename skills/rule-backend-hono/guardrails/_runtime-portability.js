/** Guardrail `hono-runtime-portability`: no Node-only APIs in a multi-runtime leaf. */

import { isJsFile } from "./_backend-hono-source.js";

const NODE_ONLY = /from\s+["']node:|\brequire\s*\(|\bprocess\.cwd\s*\(|\bBuffer\.|__dirname|__filename|\b(?:readFileSync|writeFileSync|existsSync|readdirSync)\s*\(/iu;

export const honoRuntimePortability = {
  id: "hono-runtime-portability",
  label: "Hono leaf stays portable across runtimes",
  description: "A leaf that claims Node, Bun, Deno and Cloudflare Workers support cannot import Node-only modules or use Buffer/process.cwd/fs sync APIs in handlers.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Hono application file, skipping" };
    }
    const match = NODE_ONLY.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`Node-only runtime API (${match[0]}) breaks multi-runtime portability`],
      suggestion: "Use Web Standard APIs (fetch, crypto.subtle, Request/Response) and typed c.env bindings instead of node: imports, Buffer or process.cwd.",
    };
  },
};
