/** Guardrail `worker-transferable`: posting a transferable passes its transfer list. */

import { isJsFile } from "./_workers-source.js";

const TRANSFERABLE_NAME = /\b(?:[A-Za-z_$][\w$]*\.)?(?:buffer|arrayBuffer|imageBitmap|offscreenCanvas|messagePort|port|transferable)\b/iu;
const SINGLE_ARG = /\bpostMessage\s*\(\s*([^,\n)]+)\s*\)/gu;

export const workerTransferable = {
  id: "worker-transferable",
  label: "Transferables travel in the transfer list",
  description:
    "An ArrayBuffer, ImageBitmap, OffscreenCanvas or MessagePort posted without a second transfer-list argument is cloned instead of transferred, paying a copy and losing ownership transfer.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(SINGLE_ARG)) {
      if (TRANSFERABLE_NAME.test(match[1])) {
        detail.push(`postMessage without transfer list: ${match[0].trim()}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass the transfer list as the second argument, for example worker.postMessage(buffer, [buffer]).",
    };
  },
};
