/** Labeled pairs for the four naming guardrails added in the styleguide-naming plan. */

const NAMING = "rule-styleguide-naming";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const NAMING_RULES_CORPUS = [
  {
    rule: "naming-constants-upper-snake",
    skill: NAMING,
    label: "bad",
    fileName: "src/app.js",
    why: "a module-level numeric constant in camelCase",
    code: "const maxRetries = 3;\n",
  },
  {
    rule: "naming-constants-upper-snake",
    skill: NAMING,
    label: "good",
    fileName: "src/app.js",
    why: "a module-level constant in UPPER_SNAKE_CASE",
    code: "const MAX_RETRIES = 3;\n",
  },
  {
    rule: "naming-no-type-prefix",
    skill: NAMING,
    label: "bad",
    fileName: "src/types.ts",
    why: "an interface with an I prefix",
    code: "interface IUser { id: string; }\n",
  },
  {
    rule: "naming-no-type-prefix",
    skill: NAMING,
    label: "good",
    fileName: "src/types.ts",
    why: "an interface named after its domain",
    code: "interface User { id: string; }\n",
  },
  {
    rule: "naming-file-suffix",
    skill: NAMING,
    label: "bad",
    fileName: "src/components/TodoItem/_TodoItem.v2.js",
    why: "a component suffix outside the table",
    code: "export const value = 1;\n",
  },
  {
    rule: "naming-file-suffix",
    skill: NAMING,
    label: "good",
    fileName: "src/components/TodoItem/_TodoItem.consts.js",
    why: "a component suffix from the table",
    code: "export const value = 1;\n",
  },
  {
    rule: "naming-boolean-prefix",
    skill: NAMING,
    label: "bad",
    fileName: "src/app.js",
    why: "a boolean binding with no prefix",
    code: "const open = true;\n",
  },
  {
    rule: "naming-boolean-prefix",
    skill: NAMING,
    label: "good",
    fileName: "src/app.js",
    why: "a boolean binding with an is prefix",
    code: "const isOpen = true;\n",
  },
];
