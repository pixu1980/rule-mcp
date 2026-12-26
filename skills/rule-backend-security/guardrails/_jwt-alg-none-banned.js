/** Guardrail `jwt-alg-none-banned` (backlog): the JWT alg none/confusion is rejected. */

import { isJsFile } from "./_backend-security-source.js";

const ALG_NONE = /algorithms\s*:\s*\[[^\]]*["'`]none["'`]|algorithms?\s*===?\s*["'`]none["'`]/iu;

export const jwtAlgNoneBanned = {
  id: "jwt-alg-none-banned",
  label: "JWT algorithm none is rejected",
  description: "Accepting `alg: none` or header-chosen algorithms lets an attacker strip the signature. Pin the allowed algorithms on every verify call.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    if (!ALG_NONE.test(String(code))) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["JWT algorithms permit none; pin only the expected signing algorithm"],
      suggestion: 'Pass a fixed algorithms list (for example ["RS256"]) and reject none.',
    };
  },
};
