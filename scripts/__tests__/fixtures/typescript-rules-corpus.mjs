/** Labeled pairs for the four TypeScript guardrails added in the styleguide-typescript plan. */

const TS = "rule-styleguide-typescript";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const TYPESCRIPT_RULES_CORPUS = [
  {
    rule: "ts-no-non-null-assertion",
    skill: TS,
    label: "bad",
    fileName: "sample.ts",
    why: "a postfix non-null assertion hides the missing check",
    code: "const name = user!.name;\n",
  },
  {
    rule: "ts-no-non-null-assertion",
    skill: TS,
    label: "good",
    fileName: "sample.ts",
    why: "optional chaining and a fallback narrow the value",
    code: 'const name = user?.name ?? "";\n',
  },
  {
    rule: "ts-no-unchecked-suppression",
    skill: TS,
    label: "bad",
    fileName: "sample.ts",
    why: "@ts-ignore hides an error after it disappears",
    code: "// @ts-ignore\nconst value = legacy();\n",
  },
  {
    rule: "ts-no-unchecked-suppression",
    skill: TS,
    label: "good",
    fileName: "sample.ts",
    why: "@ts-expect-error carries a reason and is checked",
    code: "// @ts-expect-error -- upstream type omits the field\nconst value = legacy();\n",
  },
  {
    rule: "ts-no-record-string-unknown",
    skill: TS,
    label: "bad",
    fileName: "sample.ts",
    why: "the broad default record has no field model",
    code: "type Data = Record<string, unknown>;\n",
  },
  {
    rule: "ts-no-record-string-unknown",
    skill: TS,
    label: "good",
    fileName: "sample.ts",
    why: "a named interface models the known fields",
    code: "interface Data { id: string }\n",
  },
  {
    rule: "ts-no-inline-type-gymnastics",
    skill: TS,
    label: "bad",
    fileName: "sample.ts",
    why: "a nested conditional type is hard to read",
    code: 'type Nested<T> = T extends string ? T extends "a" ? 1 : 2 : 3;\n',
  },
  {
    rule: "ts-no-inline-type-gymnastics",
    skill: TS,
    label: "good",
    fileName: "sample.ts",
    why: "a simple named type",
    code: "type Named = { id: string };\n",
  },
];
