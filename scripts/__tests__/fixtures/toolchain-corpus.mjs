/**
 * Labeled pairs for the toolchain skill rules (biome, eslint, husky).
 *
 * `guardrail-corpus.mjs` is at its size ceiling, so the pairs for these skills
 * live here and the accuracy fixture reads both. Each entry is judged on its
 * target rule alone.
 */

const BIOME = "rule-toolchain-biome";
const ESLINT = "rule-toolchain-eslint";
const HUSKY = "rule-toolchain-husky";
const PARCEL = "rule-toolchain-parcel";
const PNPM = "rule-toolchain-pnpm";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName?: string, fileList?: string[], why: string, code: string}>} */
export const TOOLCHAIN_CORPUS = [
  // ── Biome 2.x configuration ──
  {
    rule: "biome-no-organize-imports",
    skill: BIOME,
    label: "bad",
    fileName: "biome.json",
    why: "the top-level organizeImports key is 1.x configuration",
    code: `{\n  "organizeImports": {\n    "enabled": true\n  }\n}\n`,
  },
  {
    rule: "biome-no-organize-imports",
    skill: BIOME,
    label: "good",
    fileName: "biome.json",
    why: "import ordering lives under assist in 2.x",
    code: `{\n  "assist": {\n    "enabled": true,\n    "actions": {\n      "source": {\n        "organizeImports": "on"\n      }\n    }\n  }\n}\n`,
  },
  {
    rule: "biome-files-includes",
    skill: BIOME,
    label: "bad",
    fileName: "biome.json",
    why: "files.include and files.ignore are removed in 2.x",
    code: `{\n  "files": {\n    "include": ["src/**"]\n  }\n}\n`,
  },
  {
    rule: "biome-files-includes",
    skill: BIOME,
    label: "good",
    fileName: "biome.json",
    why: "files.includes carries both sides of the selection",
    code: `{\n  "files": {\n    "includes": ["**", "!**/dist"]\n  }\n}\n`,
  },
  {
    rule: "biome-no-linter-all",
    skill: BIOME,
    label: "bad",
    fileName: "biome.json",
    why: "linter.rules.all is removed in 2.x",
    code: `{\n  "linter": {\n    "rules": {\n      "all": true\n    }\n  }\n}\n`,
  },
  {
    rule: "biome-no-linter-all",
    skill: BIOME,
    label: "good",
    fileName: "biome.json",
    why: "preset recommended plus named group overrides is the 2.6 shape",
    code: `{\n  "linter": {\n    "rules": {\n      "preset": "recommended",\n      "complexity": {\n        "noUselessConstructor": "error"\n      }\n    }\n  }\n}\n`,
  },
  {
    rule: "biome-schema-version",
    skill: BIOME,
    label: "bad",
    fileName: "biome.json",
    why: "a 1.x schema does not match the pinned 2.6.11 install",
    code: `{\n  "$schema": "https://biomejs.dev/schemas/1.9.4/schema.json"\n}\n`,
  },
  {
    rule: "biome-schema-version",
    skill: BIOME,
    label: "good",
    fileName: "biome.json",
    why: "the schema URL carries the pinned 2.6.11 version",
    code: `{\n  "$schema": "https://biomejs.dev/schemas/2.6.11/schema.json"\n}\n`,
  },
  // ── ESLint 10 flat config ──
  {
    rule: "eslint-no-eslintrc",
    skill: ESLINT,
    label: "bad",
    fileName: ".eslintrc.json",
    why: "ESLint 10 removed the .eslintrc system and reads flat config only",
    code: `{\n  "env": { "node": true },\n  "extends": ["eslint:recommended"]\n}\n`,
  },
  {
    rule: "eslint-no-eslintrc",
    skill: ESLINT,
    label: "good",
    fileName: "eslint.config.mjs",
    why: "eslint.config.mjs is the flat config file ESLint 10 reads",
    code: `import unicorn from "eslint-plugin-unicorn";\nimport { defineConfig } from "eslint/config";\n\nexport default defineConfig([unicorn.configs.recommended]);\n`,
  },
  {
    rule: "eslint-no-formatting-rules",
    skill: ESLINT,
    label: "bad",
    fileName: "eslint.config.mjs",
    why: "quotes and semi are formatting and belong to the formatter",
    code: `export default [\n  {\n    rules: {\n      "quotes": "error",\n      "semi": ["error", "always"]\n    }\n  }\n];\n`,
  },
  {
    rule: "eslint-no-formatting-rules",
    skill: ESLINT,
    label: "good",
    fileName: "eslint.config.mjs",
    why: "the rules block keeps logic rules and leaves formatting to Prettier or Biome",
    code: `export default [\n  {\n    extends: [unicorn.configs.recommended],\n    rules: {\n      "no-console": "warn",\n      "eqeqeq": "error"\n    }\n  }\n];\n`,
  },
  {
    rule: "eslint-preset-required",
    skill: ESLINT,
    label: "bad",
    fileName: "eslint.config.mjs",
    why: "a hand-picked rules block with no preset drifts from every release",
    code: `export default [\n  {\n    files: ["**/*.js"],\n    rules: {\n      "no-console": "warn"\n    }\n  }\n];\n`,
  },
  {
    rule: "eslint-preset-required",
    skill: ESLINT,
    label: "good",
    fileName: "eslint.config.mjs",
    why: "the preset is the base and the override names only the exception",
    code: `export default [\n  {\n    extends: [unicorn.configs.recommended],\n    rules: {\n      "unicorn/no-null": "off"\n    }\n  }\n];\n`,
  },
  {
    rule: "eslint-suppression-reason",
    skill: ESLINT,
    label: "bad",
    fileName: "src/app.js",
    why: "a disable comment with no reason is an exception nobody can review",
    code: `// eslint-disable-next-line no-console\nconsole.log("ready");\n`,
  },
  {
    rule: "eslint-suppression-reason",
    skill: ESLINT,
    label: "good",
    fileName: "src/app.js",
    why: "the text after -- explains why the rule stays off on that line",
    code: `// eslint-disable-next-line no-console -- CLI startup banner\nconsole.log("ready");\n`,
  },
  // ── Husky, commitlint and lint-staged ──
  {
    rule: "husky-commitlint-scope",
    skill: HUSKY,
    label: "bad",
    fileName: "commitlint.config.js",
    why: "no scope-empty rule lets a bare fix: message through the commit-msg hook",
    code: `export default {\n  extends: ["@commitlint/config-conventional"],\n  rules: {\n    "type-enum": [2, "always", ["feat", "fix"]]\n  }\n};\n`,
  },
  {
    rule: "husky-commitlint-scope",
    skill: HUSKY,
    label: "good",
    fileName: "commitlint.config.js",
    why: "scope-empty never enforces the mandatory scope",
    code: `export default {\n  extends: ["@commitlint/config-conventional"],\n  rules: {\n    "scope-empty": [2, "never"]\n  }\n};\n`,
  },
  {
    rule: "husky-lint-staged-scope",
    skill: HUSKY,
    label: "bad",
    fileName: "package.json",
    why: "a dot target lints the whole tree instead of the staged files",
    code: `{\n  "lint-staged": {\n    "*.{js,ts}": ["biome check --write ."]\n  }\n}\n`,
  },
  {
    rule: "husky-lint-staged-scope",
    skill: HUSKY,
    label: "good",
    fileName: "package.json",
    why: "lint-staged appends the staged files to the command",
    code: `{\n  "lint-staged": {\n    "*.{js,ts}": ["biome check --write"]\n  }\n}\n`,
  },
  {
    rule: "husky-hooks-present",
    skill: HUSKY,
    label: "bad",
    fileName: "lefthook.yml",
    fileList: [".githooks/pre-commit"],
    why: "commit-msg is declared in the config with no matching hook file",
    code: `pre-commit:\n  commands:\n    lint:\n      run: pnpm lint\ncommit-msg:\n  commands:\n    message:\n      run: pnpm exec commitlint --edit {1}\n`,
  },
  {
    rule: "husky-hooks-present",
    skill: HUSKY,
    label: "good",
    fileName: "lefthook.yml",
    fileList: [".githooks/pre-commit", ".githooks/commit-msg"],
    why: "every declared hook has a matching tracked hook file",
    code: `pre-commit:\n  commands:\n    lint:\n      run: pnpm lint\ncommit-msg:\n  commands:\n    message:\n      run: pnpm exec commitlint --edit {1}\n`,
  },
  // ── Parcel 2.x inlining ──
  {
    rule: "parcel-env-allowlist",
    skill: PARCEL,
    label: "bad",
    fileName: "package.json",
    why: "a Parcel manifest with no inlineEnvironment lets every static process.env read into the bundle",
    code: `{\n  "devDependencies": {\n    "parcel": "2.16.4"\n  }\n}\n`,
  },
  {
    rule: "parcel-env-allowlist",
    skill: PARCEL,
    label: "good",
    fileName: "package.json",
    why: "the allowlist names the variables allowed into the bundle",
    code: `{\n  "devDependencies": {\n    "parcel": "2.16.4"\n  },\n  "@parcel/transformer-js": {\n    "inlineEnvironment": ["SENTRY_*"]\n  }\n}\n`,
  },
  {
    rule: "parcel-no-client-secret-env",
    skill: PARCEL,
    label: "bad",
    fileName: "src/config.js",
    why: "a secret-looking env name read in client code is inlined into the public bundle",
    code: `export const key = process.env.STRIPE_SECRET_KEY;\n`,
  },
  {
    rule: "parcel-no-client-secret-env",
    skill: PARCEL,
    label: "good",
    fileName: "src/config.js",
    why: "a public API URL is a value the browser may hold",
    code: `export const url = process.env.PUBLIC_API_URL;\n`,
  },
  // ── pnpm overrides and catalogs ──
  {
    rule: "pkg-exact-versions",
    skill: PNPM,
    label: "bad",
    fileName: "package.json",
    why: "a caret in pnpm.overrides leaves an overridden package free to move",
    code: `{\n  "pnpm": {\n    "overrides": {\n      "zod": "^3.23.0"\n    }\n  }\n}\n`,
  },
  {
    rule: "pkg-exact-versions",
    skill: PNPM,
    label: "good",
    fileName: "package.json",
    why: "an exact override pins the resolved tree",
    code: `{\n  "pnpm": {\n    "overrides": {\n      "zod": "3.23.0"\n    }\n  }\n}\n`,
  },
  {
    rule: "pkg-exact-versions",
    skill: PNPM,
    label: "bad",
    fileName: "pnpm-workspace.yaml",
    why: "a catalog entry with a range resolves a different version per install",
    code: `packages:\n  - "packages/*"\ncatalog:\n  react: ^18.3.1\n`,
  },
  {
    rule: "pkg-exact-versions",
    skill: PNPM,
    label: "good",
    fileName: "pnpm-workspace.yaml",
    why: "the catalog entry is an exact pin",
    code: `packages:\n  - "packages/*"\ncatalog:\n  react: 18.3.1\n`,
  },
];
