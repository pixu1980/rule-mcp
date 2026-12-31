/** Guardrail `eval-judge-calibrated`: LLM judges are calibrated against human labels. */

import { isJsFile } from "./_ai-evals-source.js";

const JUDGE = /\b(?:judge|llmJudge|judgePrompt|rubric)\b/u;
const CALIBRATED = /calibrat|tpr|tnr|humanLabels|human_labels|agreement/iu;

export const evalJudgeCalibrated = {
  id: "eval-judge-calibrated",
  label: "LLM judges are calibrated against human labels",
  description: "An uncalibrated judge measures the judge. Measure TPR and TNR against human labels on a held-out set before trusting the verdicts.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI evals file, skipping" };
    }
    const text = String(code);
    if (!JUDGE.test(text) || CALIBRATED.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["LLM judge has no calibration measurement (tpr/tnr) against human labels (eval-judge-calibrated)"],
      suggestion: "Measure TPR and TNR against human labels and keep the calibration split; iterate on the prompt, not the labels.",
    };
  },
};
