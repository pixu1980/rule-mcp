/** Labeled prose pairs for the Baseline guardrails. */

const BASELINE = "rule-styleguide-baseline";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName: string, why: string, code: string}>} */
export const BASELINE_CORPUS = [
  {
    rule: "baseline-no-date",
    skill: BASELINE,
    label: "bad",
    fileName: "guide.md",
    why: "a support claim cites a month and a year",
    code: "Container queries are widely available since March 2023.\n",
  },
  {
    rule: "baseline-no-date",
    skill: BASELINE,
    label: "good",
    fileName: "guide.md",
    why: "the claim names a state without a date",
    code: "Container queries are widely available.\n",
  },
  {
    rule: "baseline-no-date",
    skill: BASELINE,
    label: "good",
    fileName: "guide.md",
    why: "a dependency baseline date is not a browser support claim",
    code: "The dependency baseline was set in March 2024.\n",
  },
  {
    rule: "baseline-state-annotation",
    skill: BASELINE,
    label: "bad",
    fileName: "guide.md",
    why: "a feature recommendation names no state",
    code: "Use container queries for responsive cards.\n",
  },
  {
    rule: "baseline-state-annotation",
    skill: BASELINE,
    label: "good",
    fileName: "guide.md",
    why: "the recommendation names the state in the same sentence",
    code: "Use container queries: they are widely available.\n",
  },
  {
    rule: "baseline-state-annotation",
    skill: BASELINE,
    label: "good",
    fileName: "guide.md",
    why: "a non-feature recommendation is not a Baseline claim",
    code: "Use flexbox for layout.\n",
  },
  {
    rule: "baseline-vague",
    skill: BASELINE,
    label: "bad",
    fileName: "guide.md",
    why: "works in today's browsers names no state or browser set",
    code: "Container queries work in today's browsers.\n",
  },
  {
    rule: "baseline-vague",
    skill: BASELINE,
    label: "good",
    fileName: "guide.md",
    why: "the browser set is named explicitly",
    code: "Container queries are supported in Chrome, Edge, Firefox and Safari.\n",
  },
  {
    rule: "baseline-vague",
    skill: BASELINE,
    label: "good",
    fileName: "guide.md",
    why: "baseline rate is not a support claim",
    code: "The baseline rate improved this quarter.\n",
  },
];
