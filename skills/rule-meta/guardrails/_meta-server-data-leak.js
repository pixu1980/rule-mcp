/** Guardrail `meta-server-data-leak`: server data is filtered before serializing to the client. */

import { isJsFile } from "./_meta-source.js";

const SERVER_FETCH = /\bdb\.|\bprisma\.|\bfindFirst\b|\bfindUnique\b|\bfetch\s*\(/u;
const RAW_PROPS = /\bprops\s*:\s*\{\s*[A-Za-z_$][\w$]*\s*\}/u;

export const metaServerDataLeak = {
  id: "meta-server-data-leak",
  label: "Server data is filtered before serializing",
  description: "Returning raw server records as props serializes private fields to the client; select public fields.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a meta code file, skipping" };
    const text = String(code);
    if (!SERVER_FETCH.test(text) || !RAW_PROPS.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["server data returned as props without filtering private fields (meta-server-data-leak)"],
      suggestion: "Pick only public fields before returning props to the client.",
    };
  },
};
