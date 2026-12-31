/** Labeled pairs for the README skill guardrails. Each entry is judged on its target rule alone. */

const README = "rule-process-readme";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName: string, why: string, code: string}>} */
export const README_CORPUS = [
  {
    rule: "readme-opening-block",
    skill: README,
    label: "bad",
    fileName: "README.md",
    why: "an opening with benefit and difference but no what",
    code: "# Widget\n\nFaster, smaller, without config.\n",
  },
  {
    rule: "readme-opening-block",
    skill: README,
    label: "good",
    fileName: "README.md",
    why: "an opening stating what, benefit and difference",
    code: "# Widget\n\nWidget is a CLI that parses server logs. It saves an hour a day, unlike grep.\n",
  },
  {
    rule: "readme-getting-started",
    skill: README,
    label: "bad",
    fileName: "README.md",
    why: "an instruction that defers to the reader",
    code: "# Widget\n\n## Getting started\n\nConfigure the client as needed.\n",
  },
  {
    rule: "readme-getting-started",
    skill: README,
    label: "good",
    fileName: "README.md",
    why: "explicit copy-pasteable commands",
    code: "# Widget\n\n## Getting started\n\nRun `pnpm install`, then set `PORT=3000` in `.env`.\n",
  },
  {
    rule: "readme-no-fabricated-numbers",
    skill: README,
    label: "bad",
    fileName: "README.md",
    why: "a percentage claim with no source",
    code: "# Widget\n\nWidget is 50% faster than grep.\n",
  },
  {
    rule: "readme-no-fabricated-numbers",
    skill: README,
    label: "good",
    fileName: "README.md",
    why: "a numeric claim linked to its benchmark",
    code: "# Widget\n\nWidget is 50% faster than grep ([benchmark](https://example.com/bench)).\n",
  },
  {
    rule: "readme-no-directory-tree",
    skill: README,
    label: "bad",
    fileName: "README.md",
    why: "a hand-maintained directory tree",
    code: "# Widget\n\n```text\nwidget/\n├── src/\n└── test/\n```\n",
  },
  {
    rule: "readme-no-directory-tree",
    skill: README,
    label: "good",
    fileName: "README.md",
    why: "prose about where the code lives",
    code: "# Widget\n\nThe parser lives in `src/` and reads logs.\n",
  },
  {
    rule: "readme-no-hand-maintained-changelog",
    skill: README,
    label: "bad",
    fileName: "README.md",
    why: "release versions copied into the README",
    code: "# Widget\n\n## Changelog\n\n- 1.2.0: faster parser\n- 1.1.0: fixed timeout\n",
  },
  {
    rule: "readme-no-hand-maintained-changelog",
    skill: README,
    label: "good",
    fileName: "README.md",
    why: "a section that links the generated changelog",
    code: "# Widget\n\n## Changelog\n\nRelease notes are generated from the commits; see [CHANGELOG.md](CHANGELOG.md).\n",
  },
];
