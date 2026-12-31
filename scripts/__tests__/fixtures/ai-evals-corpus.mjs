/** Labeled pairs for the four rule-ai-evals guardrails. */

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const AI_EVALS_CORPUS = [
  {
    rule: "eval-error-analysis-first",
    skill: "rule-ai-evals",
    label: "bad",
    fileName: "src/evals/suite.ts",
    why: "an eval suite is written with no trace review or failure modes behind it",
    code: 'const evalSuite = { name: "support", judge: "gpt", passRate: 0.8 };\n',
  },
  {
    rule: "eval-error-analysis-first",
    skill: "rule-ai-evals",
    label: "good",
    fileName: "src/evals/suite.ts",
    why: "the suite records error analysis and failure modes before judging",
    code: 'const evalSuite = { name: "support", errorAnalysis: "reviewed 20 traces", failureModes: ["tone"], judge: "gpt" };\n',
  },
  {
    rule: "eval-judge-calibrated",
    skill: "rule-ai-evals",
    label: "bad",
    fileName: "src/evals/judge.ts",
    why: "an LLM judge has no agreement measurement against human labels",
    code: 'const judge = { model: "gpt", prompt: "grade this reply", scale: ["Pass", "Fail"] };\n',
  },
  {
    rule: "eval-judge-calibrated",
    skill: "rule-ai-evals",
    label: "good",
    fileName: "src/evals/judge.ts",
    why: "the judge declares TPR and TNR calibration against human labels",
    code: 'const judge = { model: "gpt", calibration: { tpr: 0.92, tnr: 0.88 }, humanLabels: true, values: ["Pass", "Fail"] };\n',
  },
  {
    rule: "eval-binary-per-failure-mode",
    skill: "rule-ai-evals",
    label: "bad",
    fileName: "src/evals/judge.ts",
    why: "several failure modes are scored on one 1-5 scale",
    code: 'const judge = { failureModes: ["tone", "accuracy"], scale: "1-5", score: true };\n',
  },
  {
    rule: "eval-binary-per-failure-mode",
    skill: "rule-ai-evals",
    label: "good",
    fileName: "src/evals/judge.ts",
    why: "one judge owns one failure mode with a binary Pass/Fail output",
    code: 'const judge = { failureMode: "tone", values: ["Pass", "Fail"] };\n',
  },
  {
    rule: "eval-owner-named",
    skill: "rule-ai-evals",
    label: "bad",
    fileName: "skills/rule-ai-evals/SKILL.md",
    why: "the review and telemetry section delegates without naming an owner",
    code: "## Review harness and telemetry\n\nCollect traces and review them on a schedule.\n",
  },
  {
    rule: "eval-owner-named",
    skill: "rule-ai-evals",
    label: "good",
    fileName: "skills/rule-ai-evals/SKILL.md",
    why: "the section names the owning skills and tool",
    code: "## Review harness and telemetry\n\nSpans and cost are owned by rule-devops-observability; the harness points at rule-process-ai.\n",
  },
];
