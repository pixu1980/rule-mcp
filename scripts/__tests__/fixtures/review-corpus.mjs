/** Labeled pairs for the code-review skill guardrails. Each entry is judged on its target rule alone. */

const REVIEW = "rule-process-code-review";

const template = (...present) =>
  [
    "# Pull request",
    present.includes("problem") ? "## Problem\nSomething is wrong." : "",
    present.includes("outcome") ? "## Outcome\nSomething changes." : "",
    present.includes("non-goals") ? "## Non-goals\nSomething stays out." : "",
    present.includes("risks") ? "## Risks\nSomething might fail." : "",
    present.includes("verification") ? "## Verification\nCommands were run." : "",
    "",
  ]
    .filter(Boolean)
    .join("\n");

const reviewDoc = (...rows) => ["# Review", "", "| Finding | Severity | Status | Evidence | Summary |", "| --- | --- | --- | --- | --- |", ...rows, ""].join("\n");

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName: string, fileList?: string[], why: string, code: string}>} */
export const REVIEW_CORPUS = [
  {
    rule: "review-pr-template",
    skill: REVIEW,
    label: "bad",
    fileName: ".github/PULL_REQUEST_TEMPLATE.md",
    why: "a template that omits verification",
    code: template("problem", "outcome", "non-goals", "risks"),
  },
  {
    rule: "review-pr-template",
    skill: REVIEW,
    label: "good",
    fileName: ".github/PULL_REQUEST_TEMPLATE.md",
    why: "a template with all five reviewable statements",
    code: template("problem", "outcome", "non-goals", "risks", "verification"),
  },
  {
    rule: "review-pr-template",
    skill: REVIEW,
    label: "bad",
    fileName: "README.md",
    fileList: [".github/workflows/ci.yml", "README.md"],
    why: "a GitHub repository with no pull request template",
    code: "# README\n",
  },
  {
    rule: "review-pr-template",
    skill: REVIEW,
    label: "good",
    fileName: "README.md",
    fileList: [".gitlab-ci.yml", "README.md"],
    why: "another forge is left alone when no template is present",
    code: "# README\n",
  },
  {
    rule: "review-finding-table",
    skill: REVIEW,
    label: "bad",
    fileName: "docs/reviews/security.md",
    why: "a findings table missing the Summary column",
    code: "| Finding | Severity | Status | Evidence |\n| --- | --- | --- | --- |\n| F1 | high | open | docs/audits/security.md |\n",
  },
  {
    rule: "review-finding-table",
    skill: REVIEW,
    label: "good",
    fileName: "docs/reviews/security.md",
    why: "a review document with a metadata table and a findings table",
    code: [
      "# Review",
      "",
      "| Field | Value |",
      "| --- | --- |",
      "| Role | security |",
      "",
      reviewDoc("| F1 | high | open | docs/audits/security.md#f1 | A real finding |"),
      "| Severity | Count |",
      "| --- | --- |",
      "| high | 1 |",
    ].join("\n"),
  },
  {
    rule: "review-severity-ladder",
    skill: REVIEW,
    label: "bad",
    fileName: "docs/reviews/security.md",
    why: "a severity outside high, medium, low and the reviewer names",
    code: reviewDoc("| F1 | info | open | docs/audits/security.md | Not on the ladder |"),
  },
  {
    rule: "review-severity-ladder",
    skill: REVIEW,
    label: "good",
    fileName: "docs/reviews/security.md",
    why: "all six accepted severity names",
    code: reviewDoc(
      "| F1 | high | open | a | Summary |",
      "| F2 | medium | open | b | Summary |",
      "| F3 | low | open | c | Summary |",
      "| F4 | blocking | open | d | Summary |",
      "| F5 | non-blocking | open | e | Summary |",
      "| F6 | question | open | f | Summary |",
    ),
  },
  {
    rule: "review-finding-table",
    skill: REVIEW,
    label: "good",
    fileName: "docs/reviews/security.md",
    why: "a review document with a findings table and a follow-up Finding-Resolution table",
    code: reviewDoc("| F1 | high | open | docs/audits/security.md | A finding |") + "\n| Finding | Resolution |\n| --- | --- |\n| F1 | fixed |\n",
  },
  {
    rule: "review-finding-table",
    skill: REVIEW,
    label: "good",
    fileName: "docs/reviews/plan-graph.md",
    why: "a historical audit record with its own non-trio table layout",
    code: "| id | Severity | Finding | Evidence | Fix | Branch |\n| --- | --- | --- | --- | --- | --- |\n| F1 | blocker | Legacy record | section 8, M2 | later | ge |\n",
  },
  {
    rule: "review-severity-ladder",
    skill: REVIEW,
    label: "good",
    fileName: "docs/reviews/plan-graph.md",
    why: "a historical audit record with its own severity vocabulary is not a findings table",
    code: "| id | Severity | Finding | Evidence | Fix | Branch |\n| --- | --- | --- | --- | --- | --- |\n| F1 | blocker | Legacy record | section 8, M2 | later | ge |\n",
  },
  {
    rule: "review-evidence-resolves",
    skill: REVIEW,
    label: "bad",
    fileName: "docs/reviews/security.md",
    fileList: ["docs/audits/security.md", "docs/reviews/security.md"],
    why: "an Evidence path that does not exist from the repository root",
    code: reviewDoc("| F1 | high | open | docs/audits/missing.md | A finding |"),
  },
  {
    rule: "review-evidence-resolves",
    skill: REVIEW,
    label: "good",
    fileName: "docs/reviews/security.md",
    fileList: ["docs/audits/security.md", "docs/reviews/security.md"],
    why: "an anchored path and a file URL both resolve",
    code: reviewDoc("| F1 | high | open | docs/audits/security.md#findings | Anchored |", "| F2 | medium | open | file:///docs/audits/security.md#findings | File URL |"),
  },
];
