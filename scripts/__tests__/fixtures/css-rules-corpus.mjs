/** Labeled pairs for the four CSS guardrails added in the styleguide-css plan. */

const CSS = "rule-styleguide-css";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName: string, why: string, code: string}>} */
export const CSS_RULES_CORPUS = [
  {
    rule: "css-no-important",
    skill: CSS,
    label: "bad",
    fileName: "component.css",
    why: "!important breaks the cascade",
    code: '[data-part="card"] { color: red !important; }\n',
  },
  {
    rule: "css-no-important",
    skill: CSS,
    label: "good",
    fileName: "component.css",
    why: "a comment mentioning !important is not a declaration",
    code: '/* Never use !important. */\n[data-part="card"] { color: red; }\n',
  },
  {
    rule: "css-unit-system",
    skill: CSS,
    label: "bad",
    fileName: "component.css",
    why: "px font size ignores root font scaling",
    code: '[data-part="card"] { font-size: 16px; }\n',
  },
  {
    rule: "css-unit-system",
    skill: CSS,
    label: "good",
    fileName: "component.css",
    why: "relative font and spacing units with a px border",
    code: '[data-part="card"] { border: 1px solid; padding: 1rem; font-size: 1rem; }\n',
  },
  {
    rule: "css-nesting-depth",
    skill: CSS,
    label: "bad",
    fileName: "component.css",
    why: "a selector nested past two levels",
    code: '[data-part="card"] { [data-part="header"] { [data-part="title"] { [data-part="caption"] { color: red; } } } }\n',
  },
  {
    rule: "css-nesting-depth",
    skill: CSS,
    label: "good",
    fileName: "component.css",
    why: "two nested levels below the root",
    code: '[data-part="card"] { [data-part="header"] { [data-part="title"] { font-weight: bold; } } }\n',
  },
  {
    rule: "css-layer-order",
    skill: CSS,
    label: "bad",
    fileName: "component.css",
    why: "a named layer block with no explicit order statement",
    code: '@layer components { [data-part="card"] { color: black; } }\n',
  },
  {
    rule: "css-layer-order",
    skill: CSS,
    label: "good",
    fileName: "component.css",
    why: "the layer order statement precedes every layer block",
    code: '@layer base, components;\n@layer base { :root { color: black; } }\n@layer components { [data-part="card"] { color: black; } }\n',
  },
];
