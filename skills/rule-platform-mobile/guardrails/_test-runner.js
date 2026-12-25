/** Guardrail `mobile-test-runner`: Expo and React Native projects use jest-expo, not Vitest. */

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

function isNativeProject(files) {
  return files.map(normalize).some((file) => /(?:^|\/)(?:app\.json|app\.config\.(?:js|ts))$/u.test(file) || /(?:^|\/)(?:android|ios)\//u.test(file));
}

export const mobileTestRunner = {
  id: "mobile-test-runner",
  label: "Expo and React Native projects use jest-expo",
  description:
    "Vitest does not run the native module layer; Expo and React Native use jest with the jest-expo preset and @testing-library/react-native. A Vitest test setup in a native project breaks at the native boundary.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");

    if (fileName && !/\.(?:json|[cm]?js|jsx|tsx?)$/iu.test(fileName)) {
      return { pass: true, note: "Not a project file, skipping" };
    }

    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    if (!isNativeProject(files)) {
      return { pass: true, note: "Not an Expo or React Native project, skipping" };
    }

    if (!/\bvitest\b/iu.test(String(code))) {
      return { pass: true, note: "No Vitest test setup" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["Vitest test setup in an Expo or React Native project: use jest with jest-expo"],
      suggestion: "Use jest with the jest-expo preset and @testing-library/react-native (mobile-test-runner); see rule-process-tdd.",
    };
  },
};
