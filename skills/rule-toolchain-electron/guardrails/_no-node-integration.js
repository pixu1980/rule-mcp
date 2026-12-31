/** Guardrail `electron-no-node-integration`: nodeIntegration stays off in the renderer. */

import { isJsFile } from "./_electron-source.js";

const NODE_INTEGRATION = /\bnodeIntegration\s*:\s*true\b/u;

export const electronNoNodeIntegration = {
  id: "electron-no-node-integration",
  label: "No nodeIntegration true in the renderer",
  description: "Leaving nodeIntegration on gives page content full Node access. Keep nodeIntegration false and contextIsolation true, with a minimal preload bridge.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const text = String(code);
    const matches = [...text.matchAll(new RegExp(NODE_INTEGRATION.source, "gu"))];
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map(() => "nodeIntegration: true leaves Node reachable from the renderer"),
      suggestion: "Set nodeIntegration: false and contextIsolation: true, and expose named functions through contextBridge.",
    };
  },
};
