/** Guardrail `no-sync-blocking` (backlog): no blocking sync APIs on the event loop. */

// Boundary: this Node leaf rule covers blocking fs/crypto/child_process sync
// APIs across the event loop; the Express leaf's
// `express-no-sync-fs-in-handler` covers fs calls inside Express handlers.

import { isJsFile } from "./_backend-node-source.js";

const SYNC =
  /\b(?:readFileSync|writeFileSync|appendFileSync|existsSync|readdirSync|statSync|lstatSync|mkdirSync|rmSync|unlinkSync|copyFileSync|renameSync|openSync|closeSync|accessSync|realpathSync|truncateSync|pbkdf2Sync|scryptSync|execSync|execFileSync|spawnSync)\b/gu;

export const noSyncBlocking = {
  id: "no-sync-blocking",
  label: "No blocking synchronous APIs on the event loop",
  description: "Synchronous fs, crypto derive and child_process APIs block the Node event loop for every concurrent request. Use their async or worker-thread equivalents.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node source file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(SYNC)) {
      detail.push(`${match[0]} blocks the event loop; use the async or worker equivalent`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use fs/promises, async crypto (pbkdf2/scrypt) or a worker thread instead of *Sync APIs.",
    };
  },
};
