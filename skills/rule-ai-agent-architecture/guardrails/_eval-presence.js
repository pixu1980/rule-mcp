/** Guardrail `ai-eval-presence`: an AI feature ships with an eval. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: NIST AI RMF MEASURE function.
const MODEL_CALL = /\.(?:chat\.completions\.create|responses\.create|generate|generateContent|invokeModel)\s*\(/u;
const EVAL_PATH = /(?:^|\/)(?:evals?|golden|rubrics?|datasets?)(?:\/|$)|(?:eval|golden|rubric|dataset)[^/]*\.[cm]?[jt]sx?$/iu;

export const aiEvalPresence = {
  id: "ai-eval-presence",
  label: "AI features ship with an eval",
  description: "An AI feature with no eval cannot tell whether a harness or prompt change helped (NIST AI RMF MEASURE).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const files = context?.fileList;
    if (!Array.isArray(files)) return { pass: true, note: "No repository file list, skipping" };
    if (!MODEL_CALL.test(String(code))) return { pass: true, failCount: 0, detail: [] };
    if (files.some((file) => EVAL_PATH.test(String(file).replaceAll("\\", "/")))) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["AI feature has no eval test in the repository (ai-eval-presence)"],
      suggestion: "Add an eval/golden dataset exercising the feature and record its score.",
    };
  },
};
