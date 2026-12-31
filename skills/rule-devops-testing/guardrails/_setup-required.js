/** Guardrail `test-setup-required`: vitest config declares setupFiles. */

import { isVitestConfig } from "./_testing-source.js";

export const testSetupRequired = {
  id: "test-setup-required",
  label: "Vitest config declares setupFiles",
  description: "A vitest config with no setupFiles leaves shared matchers, cleanup and test setup unregistered. Declare the setup file in test.setupFiles.",
  check: (code, context) => {
    if (!isVitestConfig(context?.fileName)) {
      return { pass: true, note: "Not a vitest config, skipping" };
    }
    const text = String(code);
    if (/\bsetupFiles\s*:\s*(?:\[\s*["'][^"']+["']|\s*["'][^"']+["'])/u.test(text)) {
      return { pass: true, note: "setupFiles configured" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["vitest config declares no setupFiles entry"],
      suggestion: "Add test.setupFiles with the shared setup path, for example ['./tests/setup.ts'].",
    };
  },
};
