/**
 * Labeled pairs for the method family rules (method router and BMAD leaf).
 * Each entry is judged on its target rule alone.
 */

const METHOD = "rule-method";
const BMAD = "rule-method-bmad";
const SPEC_KIT = "rule-method-spec-kit";
const OPENSPEC = "rule-method-openspec";
const GSD = "rule-method-gsd";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileList?: string[], why: string, code: string}>} */
export const METHOD_CORPUS = [
  {
    rule: "method-single-framework",
    skill: METHOD,
    label: "bad",
    fileList: ["_bmad/agents/analyst.md", ".specify/specs/001/spec.md"],
    why: "two framework marker sets with no FRAMEWORK.md naming the active one",
    code: "",
  },
  {
    rule: "method-single-framework",
    skill: METHOD,
    label: "good",
    fileList: ["_bmad/agents/analyst.md", "src/index.ts"],
    why: "one framework marker set needs no FRAMEWORK.md",
    code: "",
  },
  {
    rule: "method-output-not-in-src",
    skill: METHOD,
    label: "bad",
    fileList: ["src/_bmad-output/story.md"],
    why: "methodology output under src/ ships with the product",
    code: "",
  },
  {
    rule: "method-output-not-in-src",
    skill: METHOD,
    label: "good",
    fileList: ["docs/_bmad-output/story.md", "src/index.ts"],
    why: "methodology output stays outside src/ and skills/",
    code: "",
  },
  {
    rule: "bmad-expansion-current",
    skill: BMAD,
    label: "bad",
    why: "Build More Architect Dreams is the retired expansion",
    code: "The BMAD Method (Build More Architect Dreams) guides delivery.\n",
  },
  {
    rule: "bmad-expansion-current",
    skill: BMAD,
    label: "good",
    why: "Breakthrough Method for Agile AI-Driven Development is the current expansion",
    code: "BMAD is the Breakthrough Method for Agile AI-Driven Development.\n",
  },
  {
    rule: "bmad-install-stale",
    skill: BMAD,
    label: "bad",
    why: "npm i -g bmad-method is the retired install command",
    code: "Run npm i -g bmad-method to install.\n",
  },
  {
    rule: "bmad-install-stale",
    skill: BMAD,
    label: "good",
    why: "the stable install names its channel and date",
    code: "Stable v6 (2026-10-21): npx bmad-method install\n",
  },
  {
    rule: "bmad-dual-scaffold",
    skill: BMAD,
    label: "bad",
    fileList: ["_bmad/agents/analyst.md", "packages/app/_bmad/agents/analyst.md"],
    why: "two _bmad roots mean two scaffolds in one tree",
    code: "",
  },
  {
    rule: "bmad-dual-scaffold",
    skill: BMAD,
    label: "good",
    fileList: ["_bmad/agents/analyst.md", "_bmad/_manifest.yaml"],
    why: "one _bmad root and one manifest",
    code: "",
  },
  {
    rule: "spec-kit-constitution-required",
    skill: SPEC_KIT,
    label: "bad",
    fileList: [".specify/specs/001/spec.md"],
    why: "a .specify tree with no constitution has no principle layer",
    code: "",
  },
  {
    rule: "spec-kit-constitution-required",
    skill: SPEC_KIT,
    label: "good",
    fileList: [".specify/memory/constitution.md", ".specify/specs/001/spec.md"],
    why: "the constitution exists beside the specs",
    code: "",
  },
  {
    rule: "openspec-change-proposal",
    skill: OPENSPEC,
    label: "bad",
    fileList: ["openspec/changes/add-dark-mode/specs/theme/spec.md"],
    why: "an active change directory with no proposal has no stated why",
    code: "",
  },
  {
    rule: "openspec-change-proposal",
    skill: OPENSPEC,
    label: "good",
    fileList: ["openspec/changes/add-dark-mode/proposal.md", "openspec/changes/add-dark-mode/specs/theme/spec.md"],
    why: "the active change carries proposal.md beside its specs",
    code: "",
  },
  {
    rule: "gsd-verification-required",
    skill: GSD,
    label: "bad",
    fileList: ["planning/phases/01-alpha/01-01-PLAN.md"],
    why: "a planned phase with no verification skipped the loop's verify step",
    code: "",
  },
  {
    rule: "gsd-verification-required",
    skill: GSD,
    label: "good",
    fileList: ["planning/phases/01-alpha/01-01-PLAN.md", "planning/phases/01-alpha/01-VERIFICATION.md"],
    why: "the phase has both its plan and verification",
    code: "",
  },
];
