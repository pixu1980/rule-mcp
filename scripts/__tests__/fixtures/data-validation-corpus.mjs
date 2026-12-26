/** Labeled pairs for the two rule-data-validation guardrails. */

const SKILL = "rule-data-validation";
const FORMS = "src/validation/forms.ts";
const BODY = "skills/rule-data-validation/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const DATA_VALIDATION_CORPUS = [
  {
    rule: "validation-checksum-required",
    skill: SKILL,
    label: "bad",
    fileName: FORMS,
    why: "the IBAN regex has no mod-97 checksum step",
    code: 'export const ibanSchema = z.string().regex(/^[A-Z]{2}\\d{2}[A-Z0-9]{11,30}$/, "Invalid IBAN");\n',
  },
  {
    rule: "validation-checksum-required",
    skill: SKILL,
    label: "good",
    fileName: FORMS,
    why: "the IBAN schema calls a mod-97 checksum function",
    code: 'export function validateIban(value: string): boolean {\n  const rest = value.slice(4) + value.slice(0, 4);\n  let remainder = 0;\n  for (const char of rest) remainder = (remainder * 10 + Number(char === "X" ? 33 : 0)) % 97;\n  return remainder === 1;\n}\nexport const ibanSchema = z.string().refine(validateIban, "Invalid IBAN");\n',
  },
  {
    rule: "validation-unsourced-pattern",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the postal code table cites no standard or postal authority",
    code: "## Postal Codes\n\n| Country | Pattern |\n| --- | --- |\n| Italy | ^\\d{5}$ |\n",
  },
  {
    rule: "validation-unsourced-pattern",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the postal section cites the national postal authority source",
    code: "## Postal Codes\n\nSource: national postal authority formats.\n\n| Country | Pattern |\n| --- | --- |\n| Italy | ^\\d{5}$ |\n",
  },
];
