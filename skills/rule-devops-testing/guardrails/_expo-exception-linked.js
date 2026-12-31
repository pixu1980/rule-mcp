/** Guardrail `testing-expo-exception-linked`: the Expo exception names mobile-test-runner. */

import { isMarkdown, isTestingLeaf } from "./_testing-source.js";

const EXPO = /\b(?:expo|react native)\b/iu;

export const testingExpoExceptionLinked = {
  id: "testing-expo-exception-linked",
  label: "The Expo exception links mobile-test-runner",
  description: "The Jest exception for Expo and React Native is owned by the mobile-test-runner rule. A stated exception that names no rule cannot be followed.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isMarkdown(fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    if (fileName && !isTestingLeaf(fileName)) {
      return { pass: true, note: "Not the Testing leaf, skipping" };
    }
    const text = String(code);
    if (!EXPO.test(text)) {
      return { pass: true, note: "No Expo exception stated" };
    }
    if (text.includes("mobile-test-runner")) {
      return { pass: true, note: "Expo exception links mobile-test-runner" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["Expo/React Native exception names no mobile-test-runner rule"],
      suggestion: "Name and link the mobile-test-runner rule wherever the Expo exception is stated.",
    };
  },
};
