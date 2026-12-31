/** Unit fixtures for the three Husky guardrails: each rejects its violation and passes the wired shape. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { huskyCommitlintScope } from "../_commitlint-scope.js";
import { huskyHooksPresent } from "../_hooks-present.js";
import { huskyLintStagedScope } from "../_lint-staged-scope.js";

test("husky-commitlint-scope rejects a config with no scope-empty rule and passes scope-empty never", () => {
  const bad = 'export default { extends: ["@commitlint/config-conventional"], rules: {} };\n';
  const good = 'export default {\n  extends: ["@commitlint/config-conventional"],\n  rules: { "scope-empty": [2, "never"] },\n};\n';
  const config = { fileName: "commitlint.config.js" };

  assert.equal(huskyCommitlintScope.check(bad, config).pass, false, "no scope-empty lets a bare fix: through");
  assert.equal(huskyCommitlintScope.check(good, config).pass, true, "scope-empty never enforces the scope");
  assert.match(huskyCommitlintScope.check(bad, { fileName: "src/app.js" }).note, /skip/i);
});

test("husky-lint-staged-scope rejects whole-tree commands and passes staged commands", () => {
  const badPackage = JSON.stringify({ "lint-staged": { "*.{js,ts}": "biome check --write ." } });
  const badJs = 'export default { "*.js": "eslint . --fix" };\n';
  const good = JSON.stringify({ "lint-staged": { "*.{js,ts}": ["biome check --write"] } });

  assert.equal(huskyLintStagedScope.check(badPackage, { fileName: "package.json" }).pass, false);
  assert.equal(huskyLintStagedScope.check(badJs, { fileName: "lint-staged.config.js" }).pass, false);
  assert.equal(huskyLintStagedScope.check(good, { fileName: "package.json" }).pass, true);
  assert.match(huskyLintStagedScope.check(good, { fileName: "src/app.js" }).note, /skip/i);
});

test("husky-hooks-present rejects a declared hook with no hook file and passes matching files", () => {
  const yaml = "pre-commit:\n  commands:\n    lint:\n      run: pnpm lint\ncommit-msg:\n  commands:\n    msg:\n      run: pnpm commitlint\n";
  const badList = [".githooks/pre-commit"];
  const goodList = [".githooks/pre-commit", ".githooks/commit-msg"];
  const pkg = JSON.stringify({ husky: { hooks: { "pre-push": "pnpm test" } } });

  assert.equal(huskyHooksPresent.check(yaml, { fileName: "lefthook.yml", fileList: badList }).pass, false);
  assert.equal(huskyHooksPresent.check(yaml, { fileName: "lefthook.yml", fileList: goodList }).pass, true);
  assert.equal(huskyHooksPresent.check(pkg, { fileName: "package.json", fileList: [".husky/pre-push"] }).pass, true);
  assert.equal(huskyHooksPresent.check(pkg, { fileName: "package.json", fileList: [] }).pass, false);
  assert.match(huskyHooksPresent.check(yaml, { fileName: "lefthook.yml" }).note, /skip/i);
});
