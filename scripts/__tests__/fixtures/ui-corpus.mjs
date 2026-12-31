/**
 * Labeled pairs for the design-system guardrails that outgrew the ratcheted
 * guardrail corpus. Each entry is judged on its target rule alone.
 */

const UI = "rule-ui-design-system";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName?: string, fileList?: string[], why: string, code: string}>} */
export const UI_CORPUS = [
  {
    rule: "ui-token-no-hardcoded",
    skill: UI,
    label: "bad",
    fileName: "src/Button.css",
    why: "a file that already uses tokens hardcodes a hex color and raw spacing",
    code: `button {\n  color: var(--color-text);\n  background: #ffffff;\n  padding: 1.2rem;\n}\n`,
  },
  {
    rule: "ui-token-no-hardcoded",
    skill: UI,
    label: "good",
    fileName: "src/Button.css",
    why: "colors and spacing come from tokens",
    code: `button {\n  color: var(--color-text);\n  padding: var(--space-md);\n}\n`,
  },
  {
    rule: "ui-token-two-level",
    skill: UI,
    label: "bad",
    fileName: "tokens.json",
    why: "the component token points at a primitive palette token",
    code: `{\n  "component": {\n    "button": {\n      "bg": {\n        "$type": "color",\n        "$value": "{foundation.color.primitive.accent-500}"\n      }\n    }\n  }\n}\n`,
  },
  {
    rule: "ui-token-two-level",
    skill: UI,
    label: "good",
    fileName: "tokens.json",
    why: "the component token points at the semantic role",
    code: `{\n  "component": {\n    "button": {\n      "bg": {\n        "$type": "color",\n        "$value": "{foundation.color.semantic.primary}"\n      }\n    }\n  }\n}\n`,
  },
  {
    rule: "ui-states-required",
    skill: UI,
    label: "bad",
    fileName: "src/Save.jsx",
    why: "an interactive button with no disabled, loading or error state",
    code: `export function Save() {\n  return <button type="button">Save</button>;\n}\n`,
  },
  {
    rule: "ui-states-required",
    skill: UI,
    label: "good",
    fileName: "src/Save.jsx",
    why: "disabled, loading and error states use semantic attributes",
    code: `export function Save() {\n  return <button type="button" disabled aria-busy="true" aria-invalid="false">Save</button>;\n}\n`,
  },
  {
    rule: "ui-reduced-motion",
    skill: UI,
    label: "bad",
    fileName: "src/Button.css",
    why: "a transition with no prefers-reduced-motion query",
    code: `button {\n  transition: transform 180ms ease;\n}\n`,
  },
  {
    rule: "ui-reduced-motion",
    skill: UI,
    label: "good",
    fileName: "src/Button.css",
    why: "the reduced-motion query removes the transition",
    code: `button {\n  transition: transform 180ms ease;\n}\n@media (prefers-reduced-motion: reduce) {\n  button {\n    transition: none;\n  }\n}\n`,
  },
  {
    rule: "ui-no-remote-font",
    skill: UI,
    label: "bad",
    fileName: "src/base.css",
    why: "a remote font stylesheet is a blocking third-party dependency",
    code: `@import url("https://fonts.googleapis.com/css2?family=Inter");\n`,
  },
  {
    rule: "ui-no-remote-font",
    skill: UI,
    label: "good",
    fileName: "src/base.css",
    why: "the font is self-hosted",
    code: `@font-face {\n  font-family: Display;\n  src: url("./fonts/display.woff2") format("woff2");\n}\n`,
  },
  {
    rule: "ui-reuse-system-component",
    skill: UI,
    label: "bad",
    fileName: "src/routes/SettingsButton.jsx",
    fileList: ["packages/ui/src/Button/Button.jsx"],
    why: "a local Button duplicates the system component",
    code: `export function Button() {\n  return <button>Save</button>;\n}\n`,
  },
  {
    rule: "ui-reuse-system-component",
    skill: UI,
    label: "good",
    fileName: "src/routes/SettingsForm.jsx",
    fileList: ["packages/ui/src/Button/Button.jsx"],
    why: "SettingsForm is a local screen component, not a system duplicate",
    code: `export function SettingsForm() {\n  return <form></form>;\n}\n`,
  },
];
