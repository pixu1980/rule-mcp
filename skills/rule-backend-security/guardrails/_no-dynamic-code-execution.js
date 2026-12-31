/** Guardrail `no-dynamic-code-execution` (backlog): no eval or dynamic Function on input. */

import { isJsFile } from "./_backend-security-source.js";

const DYNAMIC = /\beval\s*\(|\bnew\s+Function\s*\(|setTimeout\s*\(\s*["'`]|setInterval\s*\(\s*["'`]/u;

export const noDynamicCodeExecution = {
  id: "no-dynamic-code-execution",
  label: "No dynamic code execution",
  description: "eval, new Function and string timers execute attacker-controlled code with application privileges. Use explicit dispatch or a safe parser.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const match = DYNAMIC.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`dynamic code execution (${match[0]}) allows code injection`],
      suggestion: "Replace eval/new Function with an explicit dispatch map or validated parser.",
    };
  },
};
