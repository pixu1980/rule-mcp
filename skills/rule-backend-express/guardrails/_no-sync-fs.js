/** Guardrail `express-no-sync-fs-in-handler`: request paths avoid synchronous fs calls. */

import { isJsFile } from "./_backend-express-source.js";

const SYNC_FS =
  /\b(?:readFileSync|writeFileSync|appendFileSync|existsSync|readdirSync|statSync|lstatSync|mkdirSync|rmSync|unlinkSync|copyFileSync|renameSync|openSync|closeSync|accessSync|realpathSync|truncateSync)\b/gu;

export const expressNoSyncFs = {
  id: "express-no-sync-fs-in-handler",
  label: "No synchronous fs in request handlers",
  description: "A synchronous filesystem call blocks the event loop for every concurrent request. Use the promise-based fs API inside an async handler.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an Express handler file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(SYNC_FS)) {
      detail.push(`synchronous fs call ${match[0]} in a request path blocks the event loop`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use fs.promises/readFile with await inside an async handler instead of readFileSync and friends.",
    };
  },
};
