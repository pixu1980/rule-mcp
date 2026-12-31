/** Guardrail `outbound-timeout` (backlog): outbound calls carry a timeout. */

import { callInner, isJsFile } from "./_backend-node-source.js";

const FETCH = /\bfetch\s*\(/gu;

export const outboundTimeout = {
  id: "outbound-timeout",
  label: "Outbound calls set a timeout",
  description: "An outbound fetch with no timeout or abort signal can hold resources forever. Pass an AbortSignal.timeout or timeout option.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node source file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(FETCH)) {
      const openParen = (match.index ?? 0) + match[0].length - 1;
      const inner = callInner(text, openParen);
      if (!/AbortSignal\.timeout|signal\s*:|timeout\s*:/iu.test(inner)) {
        detail.push("outbound fetch has no timeout or abort signal (outbound-timeout)");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass { signal: AbortSignal.timeout(ms) } (and a transport timeout) to every outbound fetch.",
    };
  },
};
