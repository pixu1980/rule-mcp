/** Guardrail `worker-no-dom`: worker code does not touch the DOM. */

import { isJsFile } from "./_workers-source.js";

const WORKER_FILE = /(?:^|\/)(?:workers?\/|.*(?:_worker|\.worker)\.[cm]?js)/iu;
const DOM = /\b(?:document|window|localStorage|sessionStorage|HTMLElement|requestAnimationFrame)\b/u;

function stripCommentsAndStrings(text) {
  return text
    .replaceAll(/\/\*[\s\S]*?\*\//gu, " ")
    .replaceAll(/(^|[^:])\/\/.*$/gmu, "$1")
    .replaceAll(/(["'`])(?:\\.|(?!\1)[^\\])*\1/gu, " ");
}

export const workerNoDom = {
  id: "worker-no-dom",
  label: "No DOM in worker code",
  description:
    "A Web Worker has no DOM, window or main-thread storage. Worker code reads its message payload and returns data; touching DOM globals inside a worker fails at runtime.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isJsFile(fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    if (!WORKER_FILE.test(fileName)) {
      return { pass: true, note: "Not a worker file, skipping" };
    }
    const matches = [...stripCommentsAndStrings(String(code)).matchAll(new RegExp(DOM.source, "gu"))].map((match) => match[0]);
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map((name) => `worker code touches DOM global: ${name}`),
      suggestion: "Keep the worker off the DOM: take data in, return data out, and leave page access on the main thread.",
    };
  },
};
