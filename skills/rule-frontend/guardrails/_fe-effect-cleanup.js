/** Guardrail `fe-effect-cleanup`: effects and subscriptions return cleanup. */

import { isJsFile } from "./_frontend-source.js";

const EFFECT = /\buseEffect\s*\(|\.subscribe\s*\(|addEventListener\s*\(/u;
const CLEANUP = /\breturn\s*\(\s*\)\s*=>|\breturn\s+[A-Za-z0-9_$.]+\s*;|\b(?:unsubscribe|removeEventListener|clearInterval|clearTimeout|cleanup)\b/u;

export const frontendFeEffectCleanup = {
  id: "fe-effect-cleanup",
  label: "Effects return cleanup",
  description: "An effect or subscription with no cleanup leaks timers and listeners; return a cleanup function.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a frontend code file, skipping" };
    const text = String(code);
    if (!EFFECT.test(text) || CLEANUP.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["effect or subscription has no cleanup (fe-effect-cleanup)"],
      suggestion: "Return a cleanup function that clears timers and unsubscribes.",
    };
  },
};
