/** Guardrail `security-verify-not-parse`: tokens are verified, never decoded and trusted. */

// Boundary: this core rule catches generic token decode helpers; the retained
// backlog `jwt-verify-not-decode` covers the `jwt.decode` API specifically.

import { isJsFile } from "./_backend-security-source.js";

const DECODE = /\b(?:decodeJwt|jwtDecode|parseToken|parseJwt)\s*\(/u;
const VERIFY = /\b(?:jwt\.verify|verifyJwt|verifyToken|verifySignature|jwtVerify)\s*\(/u;

export const securityVerifyNotParse = {
  id: "security-verify-not-parse",
  label: "Tokens are verified, not just parsed",
  description: "Decoding a token proves nothing about who created it. Verify the signature with the key and algorithm you chose before trusting any claim.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!DECODE.test(text) || VERIFY.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["token decoded and trusted without a signature verification step"],
      suggestion: "Replace the decode/parse helper with a verify function (jwt.verify) before trusting claims.",
    };
  },
};
