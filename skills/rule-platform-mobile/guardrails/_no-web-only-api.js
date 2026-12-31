/** Guardrail `mobile-no-web-only-api`: a browser-only API needs a native guard. */

const SOURCE_FILE = /\.(?:[cm]?js|jsx|tsx?)$/iu;
const BROWSER_API = /\b(?:localStorage|sessionStorage|document|window|navigator)\b/u;
const NATIVE_GUARD = /Platform\.(?:OS|select|isPad)|typeof\s+(?:window|document|localStorage)\s*[!=]==?\s*["']undefined["']|globalThis\.(?:window|document)/u;

export const mobileNoWebOnlyApi = {
  id: "mobile-no-web-only-api",
  label: "Browser-only APIs need a native guard",
  description:
    "A browser-only API such as localStorage, window or document is undefined on native unless it is guarded. Put a Platform.OS or typeof check around it so the native build does not crash.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");

    if (!SOURCE_FILE.test(fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript source file, skipping" };
    }

    const lines = String(code).split("\n");
    const detail = [];

    for (const [index, line] of lines.entries()) {
      if (!BROWSER_API.test(line)) {
        continue;
      }

      const window = lines.slice(Math.max(0, index - 1), index + 2).join(" ");

      if (!NATIVE_GUARD.test(window)) {
        detail.push(`browser-only API used without a native guard on line ${index + 1}: ${line.trim()}`);
      }
    }

    if (detail.length === 0) {
      return { pass: true, note: "All browser-only APIs are guarded" };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Guard the browser-only API with Platform.OS or a typeof check before using it on native (mobile-no-web-only-api).",
    };
  },
};
