/** Guardrail `tdd-no-mocked-subject`: a test does not mock the module it imports as its subject. */

import { isTestFile, stripCommentsOnly } from "./_test-source.js";

const IMPORT = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)["']([^"']+)["']/gu;
const MOCK = /\b(?:vi|jest)\s*\.\s*mock\s*\(\s*["']([^"']+)["']/gu;

function normalize(spec) {
  return String(spec)
    .replaceAll("\\", "/")
    .replace(/\.(?:[cm]?[jt]sx?)$/u, "")
    .replace(/^\.\//u, "");
}

export const tddNoMockedSubject = {
  id: "tdd-no-mocked-subject",
  label: "Do not mock the unit under test",
  description: "A test that mocks the module it claims to test asserts on the mock, not on the code. Mock dependencies at the boundary instead.",
  check: (code, context) => {
    if (!isTestFile(context?.fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }

    const text = stripCommentsOnly(code);
    const imports = new Set([...text.matchAll(IMPORT)].map((match) => normalize(match[1])));
    const mocked = [...text.matchAll(MOCK)].filter((match) => imports.has(normalize(match[1])));

    return {
      pass: mocked.length === 0,
      failCount: mocked.length,
      detail: mocked.map((match) => `mock of an imported subject: ${match[1]}`),
      suggestion: "Move the mock to the dependency boundary and keep the imported unit under test real.",
    };
  },
};
