/**
 * Labeled pairs for the changelog skill guardrails. Each entry is judged on
 * its target rule alone.
 */

const CHANGELOG = "rule-process-changelog";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName?: string, fileList?: string[], why: string, code: string}>} */
export const CHANGELOG_CORPUS = [
  {
    rule: "changelog-header-generated",
    skill: CHANGELOG,
    label: "bad",
    fileName: "CHANGELOG.md",
    why: "a hand-written header with no generated preamble or marker",
    code: "# Changelog\n\n## [1.0.0] - 2026-01-01\n\n### Added\n\n- A feature\n",
  },
  {
    rule: "changelog-header-generated",
    skill: CHANGELOG,
    label: "good",
    fileName: "CHANGELOG.md",
    why: "the generated preamble opens the file",
    code: "# Changelog\n\nGenerated from the commits by `scripts/build/changelog/index.mjs`. Edits made here are overwritten.\n\n## [1.0.0]\n",
  },
  {
    rule: "changelog-entry-shape",
    skill: CHANGELOG,
    label: "bad",
    fileName: "CHANGELOG.md",
    why: "free prose under a release heading is not the generated entry form",
    code: "# Changelog\n\n## [1.1.0]\n\n- free prose about the feature\n",
  },
  {
    rule: "changelog-entry-shape",
    skill: CHANGELOG,
    label: "good",
    fileName: "CHANGELOG.md",
    why: "entries carry scope, subject and hash in the generated form",
    code: "# Changelog\n\n## [1.1.0]\n\n- **installer**: back up before writing (`ade151b`)\n",
  },
  {
    rule: "changelog-release-fetch-depth",
    skill: CHANGELOG,
    label: "bad",
    fileName: ".github/workflows/ci.yml",
    why: "a changelog-check job with a shallow checkout has no tags",
    code: "jobs:\n  release-preview:\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1\n      - run: node scripts/build/changelog/index.mjs --check\n",
  },
  {
    rule: "changelog-release-fetch-depth",
    skill: CHANGELOG,
    label: "good",
    fileName: ".github/workflows/ci.yml",
    why: "the history-reading job checks out full history",
    code: "jobs:\n  release-preview:\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1\n        with:\n          fetch-depth: 0\n      - run: node scripts/build/changelog/index.mjs --check\n",
  },
  {
    rule: "changelog-omitted-types-stated",
    skill: CHANGELOG,
    label: "bad",
    fileName: "CHANGELOG.md",
    why: "a generated changelog that never names the omitted commit types",
    code: "Generated from the commits.\n\nSome commits do not become entries.\n",
  },
  {
    rule: "changelog-omitted-types-stated",
    skill: CHANGELOG,
    label: "good",
    fileName: "CHANGELOG.md",
    why: "the preamble names chore, ci, build, test and style as omitted",
    code: "Generated from the commits.\n\n`chore`, `ci`, `build`, `test` and `style` commits do not become entries.\n",
  },
  {
    rule: "changelog-formatter-ignored",
    skill: CHANGELOG,
    label: "bad",
    fileName: ".prettierignore",
    fileList: [".prettierrc", ".prettierignore"],
    why: "a configured Prettier would rewrite the generated changelog",
    code: "node_modules\n",
  },
  {
    rule: "changelog-formatter-ignored",
    skill: CHANGELOG,
    label: "good",
    fileName: ".prettierignore",
    fileList: [".prettierrc", ".prettierignore"],
    why: "CHANGELOG.md sits in the Prettier ignore list",
    code: "node_modules\nCHANGELOG.md\n",
  },
];
