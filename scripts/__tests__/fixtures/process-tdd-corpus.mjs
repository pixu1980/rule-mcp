/** Labeled pairs for the four rule-process-tdd guardrails. */

const TDD = "rule-process-tdd";
const FILE = "src/total.test.ts";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const PROCESS_TDD_CORPUS = [
  {
    rule: "tdd-no-focused-test",
    skill: TDD,
    label: "bad",
    fileName: FILE,
    why: "a committed test.only narrows the suite to one test",
    code: 'test.only("adds", () => {\n  expect(add(1, 2)).toBe(3);\n});\n',
  },
  {
    rule: "tdd-no-focused-test",
    skill: TDD,
    label: "good",
    fileName: FILE,
    why: ".only appears only inside a string and comment",
    code: '// test.only is not committed here\nconst s = "test.only(\\"x\\")";\ntest("adds", () => {\n  expect(add(1, 2)).toBe(3);\n});\n',
  },
  {
    rule: "tdd-no-assertionless-test",
    skill: TDD,
    label: "bad",
    fileName: FILE,
    why: "the test body calls code with no assertion",
    code: 'test("adds", () => {\n  add(1, 2);\n});\n',
  },
  {
    rule: "tdd-no-assertionless-test",
    skill: TDD,
    label: "good",
    fileName: FILE,
    why: "the awaited expectation is an assertion",
    code: 'test("loads", async () => {\n  await expect(load()).resolves.toBe(3);\n});\n',
  },
  {
    rule: "tdd-no-tautological-assert",
    skill: TDD,
    label: "bad",
    fileName: FILE,
    why: "expect(true).toBe(true) asserts on a literal",
    code: 'test("x", () => {\n  expect(true).toBe(true);\n});\n',
  },
  {
    rule: "tdd-no-tautological-assert",
    skill: TDD,
    label: "good",
    fileName: FILE,
    why: "the subject is computed and the expected value is not a second literal subject",
    code: 'test("adds", () => {\n  expect(add(1, 2)).toBe(3);\n});\n',
  },
  {
    rule: "tdd-no-mocked-subject",
    skill: TDD,
    label: "bad",
    fileName: "src/charge.test.ts",
    why: "the test mocks the module it imports as the subject",
    code: 'import { charge } from "./charge.js";\nvi.mock("./charge.js");\ntest("charges", () => {\n  expect(charge(1)).toBe(1);\n});\n',
  },
  {
    rule: "tdd-no-mocked-subject",
    skill: TDD,
    label: "good",
    fileName: "src/charge.test.ts",
    why: "the test mocks a dependency, not the subject",
    code: 'import { charge } from "./charge.js";\nvi.mock("./db.js");\ntest("charges", () => {\n  expect(charge(1)).toBe(1);\n});\n',
  },
];
