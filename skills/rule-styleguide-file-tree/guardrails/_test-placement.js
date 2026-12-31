/** Guardrail `file-tree-test-placement`: test files live under __tests__/. */

const TEST_FILE = /\.(?:test|spec)\.[cm]?[jt]sx?$/iu;
const TEST_DIR = /(?:^|\/)__tests__\//u;

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

export const fileTreeTestPlacement = {
  id: "file-tree-test-placement",
  label: "Test files live under the tests directory",
  description: "Tests sit in a `__tests__/` folder beside the code they test. A _Component.test.js file loose in the tree looks like source and drifts from the convention.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");

    if (fileName === "" || !TEST_FILE.test(fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }

    if (TEST_DIR.test(fileName)) {
      return { pass: true, note: "Test file inside __tests__/" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`${fileName} is a test file outside __tests__/`],
      suggestion: "Move the test file under a __tests__/ folder beside the code it tests.",
    };
  },
};
