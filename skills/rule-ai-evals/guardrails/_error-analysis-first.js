/** Guardrail `eval-error-analysis-first`: an eval suite is built on error analysis before judges. */

import { isJsFile } from "./_ai-evals-source.js";

const EVAL_SUITE = /\b(?:evalSuite|evalName|passRate|llmJudge|judge)\b/u;
const ERROR_ANALYSIS = /errorAnalysis|error_analysis|traceReview|trace_review|failureModes|failure_modes|annotat|read.{0,12}traces/iu;

export const evalErrorAnalysisFirst = {
  id: "eval-error-analysis-first",
  label: "Evals start with trace review and error analysis",
  description: "An eval suite written with no trace review behind it measures guessed failure modes. Read traces, annotate them and count failure modes before writing judges.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI evals file, skipping" };
    }
    const text = String(code);
    if (!EVAL_SUITE.test(text) || ERROR_ANALYSIS.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["eval suite has no trace review or error analysis behind it (eval-error-analysis-first)"],
      suggestion: "Read traces and annotate failure modes before adding judges; record the analysis beside the suite.",
    };
  },
};
