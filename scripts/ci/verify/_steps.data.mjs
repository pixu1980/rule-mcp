/** @module scripts/ci/verify/steps.data - what `pnpm verify` runs, and what it cannot run */

/**
 * One step of the local mirror of `.github/workflows/ci.yml`.
 *
 * `job` names the CI job the step stands in for, so a new job cannot be added
 * without either a step or a line in {@link CANNOT_RUN_LOCALLY}: the test reads
 * the workflow and compares.
 *
 * @typedef {{ job: string, name: string, command: string[], full?: boolean }} Step
 */

/** @type {Step[]} */
export const STEPS = [
  { job: "lint", name: "version sync", command: ["node", "scripts/build/version/index.mjs", "--check"] },
  { job: "lint", name: "census is current", command: ["node", "--import", "./scripts/alias-hook.mjs", "scripts/reports/census/index.mjs", "--check"] },
  { job: "lint", name: "prettier", command: ["pnpm", "exec", "prettier", "--check", "**/*.{js,mjs,json,md}", "--ignore-path", ".gitignore", "--ignore-path", ".prettierignore"] },
  { job: "lint", name: "eslint", command: ["pnpm", "exec", "eslint", "bin/", "packages/", "scripts/__tests__/", "--max-warnings", "50"] },
  { job: "test", name: "quick suite", command: ["node", "--import", "./scripts/alias-hook.mjs", "scripts/ci/run-tests/index.mjs", "quick"] },
  {
    job: "lint",
    name: "pseudo-locale fixture",
    command: ["node", "--import", "./scripts/alias-hook.mjs", "--test", "scripts/__tests__/ci/pseudo-locale-render.test.mjs"],
  },
  { job: "audit", name: "dependency audit", command: ["pnpm", "audit:gate"] },
  { job: "release-preview", name: "next version derives", command: ["node", "--import", "./scripts/alias-hook.mjs", "scripts/build/version/index.mjs", "--next"] },
  { job: "release-preview", name: "changelog is current", command: ["node", "--import", "./scripts/alias-hook.mjs", "scripts/build/changelog/index.mjs", "--check"] },
  {
    job: "lint",
    name: "boxes are rectangles",
    command: ["node", "--test", "--import", "./scripts/alias-hook.mjs", "packages/mcp/core/text/ascii-box/__tests__/_ascii-box.test.mjs"],
  },
  { job: "workflows", name: "workflow audit (zizmor)", command: ["zizmor", ".github/workflows"], optional: true },
  { job: "coverage", name: "coverage gate", command: ["pnpm", "test:coverage"], full: true },
];

/**
 * The jobs this command cannot reproduce, and why.
 *
 * A step that silently disappears is worse than one that says it is missing:
 * the caller reads this list and knows what the push will exercise and nothing
 * local did.
 *
 * @type {Array<{ job: string, reason: string }>}
 */
export const CANNOT_RUN_LOCALLY = [
  { job: "secrets", reason: "scans the patch a push or a pull request would send; the pre-commit hook runs the same scan over the staged patch" },
  { job: "commit-lint", reason: "validates a commit range; the commit-msg hook validates the message as it is written" },
];

/**
 * The steps to run, filtered by mode.
 *
 * @param {{ full?: boolean }} [options]
 * @returns {Step[]}
 */
export function stepsFor(options = {}) {
  return STEPS.filter((step) => !step.full || options.full);
}
