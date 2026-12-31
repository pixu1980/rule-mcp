/** Guardrail `node-workers-transfer-detached`: never read a buffer after transferring it. */

import { isJsFile } from "./_backend-workers-source.js";

const ASSIGN = /(?:const|let)\s+(\w+)\s*=[^;\n]*;/gu;

export const nodeWorkersTransferDetached = {
  id: "node-workers-transfer-detached",
  label: "Transferred buffers are not read afterwards",
  description: "postMessage transferList detaches the transferred ArrayBuffer; reading the old view afterwards fails or yields empty data.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node worker file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(ASSIGN)) {
      const name = match[1];
      const rest = text.slice((match.index ?? 0) + match[0].length);
      const transfer = new RegExp(`postMessage\\s*\\([^;]*\\[\\s*${name}\\.buffer\\s*\\][^;]*;`, "u").exec(rest);
      if (!transfer) continue;
      const after = rest.slice(transfer.index + transfer[0].length);
      if (new RegExp(`\\b${name}\\.`, "u").test(after)) {
        detail.push(`buffer "${name}" is read after transfer in postMessage; the buffer is detached`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Copy the buffer before transfer or stop using the transferred view after postMessage; allocate a new buffer if needed.",
    };
  },
};
