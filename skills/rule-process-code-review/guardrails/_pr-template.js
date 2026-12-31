/** Guardrail `review-pr-template`: a pull request template carries the five reviewable statements. */

/** All GitHub template spellings under root, .github/ and docs/. */
const TEMPLATE_FILE = /(?:^|\/)(?:(?:\.github|docs)\/)?(?:pull_request_template|PULL_REQUEST_TEMPLATE)\.md$/u;
const GITHUB_MARKER = /(?:^|\/)\.github\//u;
const REQUIRED = [
  ["problem", /\bproblem\b/iu],
  ["outcome", /\boutcome\b/iu],
  ["non-goals", /\bnon-goals?\b|\bnon goals?\b/iu],
  ["risks", /\brisks?\b/iu],
  ["verification", /\bverification\b/iu],
];

export const reviewPrTemplate = {
  id: "review-pr-template",
  label: "Pull request template states problem, outcome, non-goals, risks and verification",
  description:
    "A pull request template is what makes a change reviewable before the diff lands. The rule reads all GitHub spellings under root, .github/ and docs/, and a GitHub repository with no template at all fails while another forge is left alone.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const files = context?.fileList;

    if (TEMPLATE_FILE.test(fileName)) {
      const missing = REQUIRED.filter(([, pattern]) => !pattern.test(String(code))).map(([name]) => name);

      return {
        pass: missing.length === 0,
        failCount: missing.length,
        detail: missing.map((name) => `missing ${name}`),
        suggestion: "Add the problem, outcome, non-goals, risks, and verification sections to the pull request template.",
      };
    }

    if (Array.isArray(files) && files.some((file) => GITHUB_MARKER.test(file)) && !files.some((file) => TEMPLATE_FILE.test(file))) {
      return {
        pass: false,
        failCount: 1,
        detail: ["GitHub repository has no pull request template"],
        suggestion: "Add .github/PULL_REQUEST_TEMPLATE.md with problem, outcome, non-goals, risks, and verification.",
      };
    }

    return { pass: true, note: "Not a pull request template, skipping" };
  },
};
