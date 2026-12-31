/**
 * The test suites, defined once, by glob.
 *
 * A suite is globs plus optional serial steps. New `*.test.mjs` files are
 * picked up by the pattern that covers their directory - adding a test never
 * edits package.json or ci.yml again (ADR 053, phase 6).
 *
 * - `steps`: plain node scripts that run serially, in order, before the globs
 *   (they are not `node --test` files: smoke prints its own report, docs-scan
 *   walks the docs tree).
 * - `globs`: expanded and handed to one `node --test` invocation, which runs
 *   each file in its own child process.
 * - `shell`: [command, ...args] tuples run after the tests (syntax checks).
 * - `include`: other suites composed in, deduplicated.
 */
export const SUITES = {
  quick: {
    steps: [
      "scripts/__tests__/smoke.mjs",
      "packages/mcp/core/skills/__tests__/_ai.test.mjs",
      "packages/mcp/core/skills/__tests__/_detector.test.mjs",
      "packages/mcp/core/skills/__tests__/_framework-routing.test.mjs",
    ],
  },
  skills: {
    // The asset trees ship their own node:test files beside the code they cover,
    // in tests/ rather than __tests__, so nothing rooted at packages/mcp/ or tests/
    // reaches them. The example lint step runs the catalog guardrails over every
    // non-test example JS file. Two files under skills/ belong to another runner
    // and stay out: demo.test.js is a Playwright spec, and _parse-csv.test.js is
    // a vitest example that runs in the user's project (exclusion recorded by
    // docs/plans/skills/frontend/_rule-mcp-frontend-workers.md).
    steps: ["scripts/ci/example-lint/index.mjs"],
    globs: ["skills/**/tests/*.test.js", "skills/**/scripts/*.test.mjs"],
    exclude: ["skills/rule-frontend-workers/references/examples/src/tasks/_parse-csv.test.js"],
  },
  foundations: {
    // `tests/` is not one directory: the docs, the installers, the plans and the
    // release gates are four independent trees, and three of them had no glob, so
    // their suites only ran when somebody typed the path by hand. `tests/e2e` is
    // deliberately outside: it is a Playwright spec tree, not a `node --test` one.
    globs: [
      "scripts/__tests__/docs/**/*.test.mjs",
      "scripts/__tests__/installers/**/*.test.mjs",
      "scripts/__tests__/plans/**/*.test.mjs",
      "scripts/__tests__/release/**/*.test.mjs",
      "scripts/__tests__/ci/**/*.test.mjs",
      // `scripts/**/__tests__/*.test.mjs` stops at the files directly inside
      // `__tests__`, so the five tests under `hooks/` ran only when somebody
      // typed the path by hand.
      "scripts/__tests__/hooks/**/*.test.mjs",
      "packages/**/__tests__/*.test.mjs",
      "scripts/**/__tests__/*.test.mjs",
      "skills/**/__tests__/*.test.mjs",
    ],
    include: ["skills"],
  },
  installer: {
    globs: ["packages/mcp/cli/**/__tests__/*.test.mjs"],
    shell: [
      ["bash", "-n", "scripts/install.sh"],
      ["bash", "-n", "scripts/uninstall.sh"],
    ],
  },
  all: {
    steps: ["scripts/__tests__/smoke.mjs", "scripts/__tests__/docs/docs-scan.mjs"],
    include: ["foundations", "installer", "skills"],
  },
};
