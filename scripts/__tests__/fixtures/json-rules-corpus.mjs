/** Labeled pairs for the five JSON guardrails added in the styleguide-json plan. */

const JSON_SKILL = "rule-styleguide-json";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const JSON_RULES_CORPUS = [
  {
    rule: "json-valid",
    skill: JSON_SKILL,
    label: "bad",
    fileName: "data.json",
    why: "a .json file that does not parse",
    code: '{"id":}\n',
  },
  {
    rule: "json-valid",
    skill: JSON_SKILL,
    label: "good",
    fileName: "data.json",
    why: "a valid JSON object",
    code: '{"id":"a","count":2}\n',
  },
  {
    rule: "json-no-comments",
    skill: JSON_SKILL,
    label: "bad",
    fileName: "data.json",
    why: "a // comment in a .json file",
    code: '{\n  // comment\n  "id": "a"\n}\n',
  },
  {
    rule: "json-no-comments",
    skill: JSON_SKILL,
    label: "good",
    fileName: "data.json",
    why: "comment markers inside a string are data, not comments",
    code: '{"url":"https://example.com","text":"/* not a comment */"}\n',
  },
  {
    rule: "json-no-trailing-comma",
    skill: JSON_SKILL,
    label: "bad",
    fileName: "data.json",
    why: "a trailing comma before the closing bracket",
    code: '{"items":[1,2,]}\n',
  },
  {
    rule: "json-no-trailing-comma",
    skill: JSON_SKILL,
    label: "good",
    fileName: "data.json",
    why: "no trailing comma before the closing bracket",
    code: '{"items":[1,2]}\n',
  },
  {
    rule: "json-schema-present",
    skill: JSON_SKILL,
    label: "bad",
    fileName: "data.json",
    why: "a schemaVersion contract with no $schema",
    code: '{"schemaVersion":1,"id":"a"}\n',
  },
  {
    rule: "json-schema-present",
    skill: JSON_SKILL,
    label: "good",
    fileName: "data.json",
    why: "a declared contract with $schema",
    code: '{"$schema":"./a.schema.json","schemaVersion":1,"id":"a"}\n',
  },
  {
    rule: "json-date-iso8601",
    skill: JSON_SKILL,
    label: "bad",
    fileName: "data.json",
    why: "a localized date string instead of UTC ISO 8601",
    code: '{"createdAt":"19/01/2026"}\n',
  },
  {
    rule: "json-date-iso8601",
    skill: JSON_SKILL,
    label: "good",
    fileName: "data.json",
    why: "an ISO 8601 UTC timestamp",
    code: '{"createdAt":"2026-01-19T10:15:00Z"}\n',
  },
];
