/** Guardrail `jwt-verify-not-decode` (backlog): JWT uses verify, not decode. */

// Boundary: the core `security-verify-not-parse` catches generic decode/parse
// helpers; this retained backlog id catches the `jwt.decode` API.

import { isJsFile } from "./_backend-security-source.js";

const JWT_DECODE = /\b(?:jsonwebtoken\.)?decode\s*\(|\bjwt\.decode\s*\(/u;

export const jwtVerifyNotDecode = {
  id: "jwt-verify-not-decode",
  label: "JWTs are verified, not decoded",
  description: "`jwt.decode` reads the payload without checking the signature. Use `jwt.verify` with pinned algorithms and key.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const match = JWT_DECODE.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["jwt.decode is used instead of jwt.verify; signature and claims are not checked"],
      suggestion: 'Call jwt.verify(token, key, { algorithms: ["RS256"] }) before reading claims.',
    };
  },
};
