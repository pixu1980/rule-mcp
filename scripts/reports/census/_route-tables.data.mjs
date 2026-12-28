/** Areas whose route table and Quick Selection are rendered by the census. */

export const ROUTE_TABLE_AREAS = ["rule-process"];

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
