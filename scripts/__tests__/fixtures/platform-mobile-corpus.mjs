/** Labeled pairs for the four rule-platform-mobile guardrails. */

const MOBILE = "rule-platform-mobile";
const SKILL_FILE = "skills/rule-platform-mobile/SKILL.md";
const PACKAGE_JSON = "package.json";
const APP_JSON = "app.json";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string, fileList?: string[]}>} */
export const PLATFORM_MOBILE_CORPUS = [
  {
    rule: "mobile-test-runner",
    skill: MOBILE,
    label: "bad",
    fileName: PACKAGE_JSON,
    fileList: [PACKAGE_JSON, APP_JSON],
    why: "an Expo project configures Vitest as its test runner",
    code: '{\n  "scripts": {\n    "test": "vitest run"\n  }\n}\n',
  },
  {
    rule: "mobile-test-runner",
    skill: MOBILE,
    label: "good",
    fileName: PACKAGE_JSON,
    fileList: [PACKAGE_JSON, APP_JSON],
    why: "an Expo project uses jest with the jest-expo preset",
    code: '{\n  "scripts": {\n    "test": "jest"\n  }\n}\n',
  },
  {
    rule: "mobile-no-web-only-api",
    skill: MOBILE,
    label: "bad",
    fileName: "src/screen.tsx",
    fileList: ["src/screen.tsx"],
    why: "a browser-only storage API is used without a native guard",
    code: 'const token = localStorage.getItem("token");\n',
  },
  {
    rule: "mobile-no-web-only-api",
    skill: MOBILE,
    label: "good",
    fileName: "src/screen.tsx",
    fileList: ["src/screen.tsx"],
    why: "the browser API is behind a native platform guard",
    code: 'if (Platform.OS === "web") {\n  localStorage.getItem("token");\n}\n',
  },
  {
    rule: "mobile-owner-named",
    skill: MOBILE,
    label: "bad",
    fileName: SKILL_FILE,
    fileList: [SKILL_FILE],
    why: "the delegated section names no owner skill",
    code: "## See also\n\n- [expo docs](https://docs.expo.dev/)\n",
  },
  {
    rule: "mobile-owner-named",
    skill: MOBILE,
    label: "good",
    fileName: SKILL_FILE,
    fileList: [SKILL_FILE],
    why: "the delegated section names the testing owner",
    code: "## See also\n\n- [rule-process-tdd](../rule-process-tdd/SKILL.md) - testing\n",
  },
  {
    rule: "mobile-no-stale-skill-id",
    skill: MOBILE,
    label: "bad",
    fileName: SKILL_FILE,
    fileList: [SKILL_FILE],
    why: "a skill id names no skill directory",
    code: "Use rule-process-missing for tests.\n",
  },
  {
    rule: "mobile-no-stale-skill-id",
    skill: MOBILE,
    label: "good",
    fileName: SKILL_FILE,
    fileList: [SKILL_FILE, "skills/rule-process-tdd/SKILL.md"],
    why: "every skill id has a matching directory",
    code: "Use rule-process-tdd for tests.\n",
  },
];
