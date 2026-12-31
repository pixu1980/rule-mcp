/** Guardrail `hydration-safe`: browser-only globals are guarded during render. */

import { isJsFile } from "./_meta-source.js";

const BROWSER_GLOBAL = /\b(?:window|document|localStorage|sessionStorage|navigator)\./u;
const GUARD = /typeof\s+(?:window|document|localStorage|sessionStorage|navigator)|useEffect\s*\(|onMounted\s*\(|ClientOnly|["']use client["']/u;

export const metaHydrationSafe = {
  id: "hydration-safe",
  label: "Browser globals are guarded for hydration",
  description: "Reading window or document during render breaks server/client hydration; guard it behind an effect or typeof check.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a meta code file, skipping" };
    const text = String(code);
    if (!BROWSER_GLOBAL.test(text) || GUARD.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["browser global read during render without a hydration guard (hydration-safe)"],
      suggestion: "Read the browser global in an effect or behind a typeof window guard.",
    };
  },
};
