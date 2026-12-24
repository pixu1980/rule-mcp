/** Unit fixtures for the four ESLint guardrails: each rejects its violation and passes the flat-config shape. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { eslintNoEslintrc } from "../_no-eslintrc.js";
import { eslintNoFormattingRules } from "../_no-formatting-rules.js";
import { eslintPresetRequired } from "../_preset-required.js";
import { eslintSuppressionReason } from "../_suppression-reason.js";

const flat = 'import unicorn from "eslint-plugin-unicorn";\nexport default [{ extends: [unicorn.configs.recommended] }];\n';

test("eslint-no-eslintrc rejects .eslintrc files and passes eslint.config.mjs", () => {
  const legacy = eslintNoEslintrc.check("{}", { fileName: ".eslintrc.json" });
  const bare = eslintNoEslintrc.check("", { fileName: "packages/app/.eslintrc" });
  const good = eslintNoEslintrc.check(flat, { fileName: "eslint.config.mjs" });

  assert.equal(legacy.pass, false, "a .eslintrc.json file is removed configuration");
  assert.equal(bare.pass, false, "a bare .eslintrc file is removed configuration");
  assert.equal(good.pass, true, "eslint.config.mjs is the flat config name");
  assert.match(eslintNoEslintrc.check("{}").note, /skip/i, "no file name cannot be a legacy file");
});

test("eslint-no-formatting-rules rejects quotes/semi/indent/comma-dangle and passes non-formatting rules", () => {
  const bad = 'export default [{ rules: { quotes: "error", semi: ["error", "always"], indent: 2, "comma-dangle": "warn" } }];\n';
  const off = 'export default [{ rules: { quotes: "off", semi: 0 } }];\n';
  const good = 'export default [{ rules: { "no-console": "warn", eqeqeq: "error" } }];\n';

  const report = eslintNoFormattingRules.check(bad);

  assert.equal(report.pass, false, "formatting rules are not ESLint's job");
  assert.equal(report.failCount, 4);
  assert.equal(eslintNoFormattingRules.check(off).pass, true, "turning a rule off is not enabling it");
  assert.equal(eslintNoFormattingRules.check(good).pass, true, "logic rules stay in ESLint");
});

test("eslint-preset-required rejects hand-picked rules alone and passes a preset base", () => {
  const bad = 'export default [{ files: ["**/*.js"], rules: { "no-console": "warn" } }];\n';
  const good = 'export default [{ extends: [unicorn.configs.recommended], rules: { "unicorn/no-null": "off" } }];\n';
  const spread = 'export default [{ ...js.configs.recommended, rules: { eqeqeq: "error" } }];\n';

  assert.equal(eslintPresetRequired.check(bad).pass, false, "rules without a preset drift from releases");
  assert.equal(eslintPresetRequired.check(good).pass, true, "extends carries the preset");
  assert.equal(eslintPresetRequired.check(spread).pass, true, "a spread configs preset counts");
  assert.match(eslintPresetRequired.check('export default [{ ignores: ["dist/"] }];\n').note, /skip/i);
});

test("eslint-suppression-reason rejects bare disable comments and passes commented ones", () => {
  const bad = "// eslint-disable-next-line no-console\nconsole.log(value);\n";
  const block = "/* eslint-disable no-console */\n";
  const good = "// eslint-disable-next-line no-console -- audit log for the CLI\nconsole.log(value);\n";
  const inline = "const x = 1; // eslint-disable-line no-magic-numbers -- protocol constant\n";

  assert.equal(eslintSuppressionReason.check(bad, { fileName: "src/app.js" }).pass, false);
  assert.equal(eslintSuppressionReason.check(block, { fileName: "src/app.js" }).pass, false);
  assert.equal(eslintSuppressionReason.check(good, { fileName: "src/app.js" }).pass, true);
  assert.equal(eslintSuppressionReason.check(inline, { fileName: "src/app.js" }).pass, true);
  assert.match(eslintSuppressionReason.check(bad, { fileName: "README.md" }).note, /skip/i, "markdown prose is not a linted file");
});
