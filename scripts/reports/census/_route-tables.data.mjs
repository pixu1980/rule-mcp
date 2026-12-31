/** Areas whose route table and Quick Selection are rendered by the census. */

export const ROUTE_TABLE_TARGETS = [
  { key: "rule-process", file: "skills/rule-process/SKILL.md", prefix: "rule-process-", blocks: ["route-table"], quickSelection: true },
  { key: "rule", file: "skills/rule/SKILL.md", prefix: "rule-", blocks: ["route-table"], quickSelection: false },
  { key: "rule-styleguide", file: "skills/rule-styleguide/SKILL.md", prefix: "rule-styleguide-", blocks: ["owner-map"], quickSelection: false },
  { key: "rule-toolchain", file: "skills/rule-toolchain/SKILL.md", prefix: "rule-toolchain-", blocks: ["route-table"], quickSelection: false },
  { key: "rule-ui", file: "skills/rule-ui/SKILL.md", prefix: "rule-ui-", blocks: ["route-table"], quickSelection: false },
];

/** Explicit Quick Selection order per area; skills absent here append alphabetically. */
export const ROUTE_TABLE_ORDER = {
  "rule-process": [
    "rule-process-tdd",
    "rule-process-adr",
    "rule-process-changelog",
    "rule-process-code-review",
    "rule-process-readme",
    "rule-process-npm-release",
    "rule-process-uv-release",
    "rule-process-cargo-release",
    "rule-process-ai",
  ],
};

/** Explicit Quick Selection prompts; skills without one use their heading purpose. */
export const ROUTE_TABLE_QUICK = {
  "rule-process": {
    "rule-process-tdd": "Need to write a failing test first?",
    "rule-process-adr": "Need to record a decision?",
    "rule-process-changelog": "Need a changelog from the commits?",
    "rule-process-code-review": "Need PR/MR review guidance?",
    "rule-process-readme": "Need README structure?",
    "rule-process-npm-release": "Need to publish an npm package safely?",
    "rule-process-uv-release": "Need to publish a Python package safely?",
    "rule-process-cargo-release": "Need to publish a Rust crate safely?",
    "rule-process-ai": "Need to keep a change minimal, or write English prose?",
  },
};
