/** Guardrail `testing-single-runner`: one runner unless the Expo exception applies. */

import { isPackageJson } from "./_testing-source.js";

const OTHER_RUNNER = /["']?(jest|mocha|jasmine)["']?\s*:/gu;
const EXPO = /["'](?:expo|react-native|jest-expo)["']/u;

export const testingSingleRunner = {
  id: "testing-single-runner",
  label: "One test runner unless the Expo exception applies",
  description:
    "Vitest (or node:test) is the runner. Jest, Mocha and Jasmine are second runners with second configs, mocks and coverage reports; Jest stays the Expo and React Native exception.",
  check: (code, context) => {
    if (!isPackageJson(context?.fileName)) {
      return { pass: true, note: "Not a package.json, skipping" };
    }
    const text = String(code);
    if (EXPO.test(text)) {
      return { pass: true, note: "Expo/React Native exception applies" };
    }
    const matches = [...text.matchAll(OTHER_RUNNER)].map((match) => match[1]);
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map((runner) => `second test runner configured: ${runner}`),
      suggestion: "Use vitest or node:test; Jest stays the Expo/React Native exception via mobile-test-runner.",
    };
  },
};
