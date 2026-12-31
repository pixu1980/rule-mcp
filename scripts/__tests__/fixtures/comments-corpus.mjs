/** Labeled comment-rule pairs added with the license, suppression, marker and deprecation guardrails. */

const COMMENTS = "rule-styleguide-comments";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName: string, fileList?: string[], why: string, code: string}>} */
export const COMMENTS_CORPUS = [
  {
    rule: "comment-license-header",
    skill: COMMENTS,
    label: "bad",
    fileName: "src/widget.js",
    fileList: ["src/widget.js"],
    why: "a source file with neither SPDX header nor central LICENSE + REUSE.toml terms",
    code: "export const a = 1;\n",
  },
  {
    rule: "comment-license-header",
    skill: COMMENTS,
    label: "good",
    fileName: "src/widget.js",
    why: "the two-line SPDX header is present",
    code: "// SPDX-FileCopyrightText: 2025-2026 pixu1980\n// SPDX-License-Identifier: MIT\nexport const a = 1;\n",
  },
  {
    rule: "comment-license-header",
    skill: COMMENTS,
    label: "good",
    fileName: "src/widget.js",
    fileList: ["LICENSE", "REUSE.toml", "src/widget.js"],
    why: "the central LICENSE and REUSE.toml hold the grant",
    code: "export const a = 1;\n",
  },
  {
    rule: "comment-suppression-reason",
    skill: COMMENTS,
    label: "bad",
    fileName: "src/widget.js",
    why: "an eslint suppression with no reason on its line",
    code: "// eslint-disable-next-line no-console\nconsole.log('start');\n",
  },
  {
    rule: "comment-suppression-reason",
    skill: COMMENTS,
    label: "good",
    fileName: "src/widget.js",
    why: "the suppression carries its reason after --",
    code: "// eslint-disable-next-line no-console -- banner runs before the logger\nconsole.log('start');\n",
  },
  {
    rule: "comment-no-bare-marker",
    skill: COMMENTS,
    label: "bad",
    fileName: "src/widget.js",
    why: "a TODO with no issue reference",
    code: "// TODO: clean this up later\n",
  },
  {
    rule: "comment-no-bare-marker",
    skill: COMMENTS,
    label: "good",
    fileName: "src/widget.js",
    why: "the TODO names the issue that closes it",
    code: "// TODO(#142): remove the legacy endpoint once the mobile client ships.\n",
  },
  {
    rule: "comment-deprecated-successor",
    skill: COMMENTS,
    label: "bad",
    fileName: "src/widget.js",
    why: "a deprecated export with no successor",
    code: "/** @deprecated */\nexport function renderCard() {}\n",
  },
  {
    rule: "comment-deprecated-successor",
    skill: COMMENTS,
    label: "good",
    fileName: "src/widget.js",
    why: "the @deprecated tag names {@link renderPanel}",
    code: "/** @deprecated Use {@link renderPanel} instead. */\nexport function renderCard() {}\n",
  },
];
