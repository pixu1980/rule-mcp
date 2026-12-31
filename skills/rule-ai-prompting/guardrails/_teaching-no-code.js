/** Guardrail `ai-prompt-teaching-no-code`: in learning mode, teach the next step instead of writing code. */

import { isJsFile } from "./_ai-prompting-source.js";

const TEACHING_MODE = /(?:learningMode|teachingMode|learning_mode|teaching_mode)\s*:\s*true/iu;
const SOLUTION_CODE = /```|\b(?:function|class|interface)\s+[A-Za-z_$][\w$]*\s*[({]|\bexport\s+(?:function|class|const)\b|\breturn\s+\d+\s*;/u;

export const aiPromptTeachingNoCode = {
  id: "ai-prompt-teaching-no-code",
  label: "Learning mode teaches instead of writing the solution",
  description: "In learning mode, no code in and no code out. The agent explains, generates test cases and reviews the learner's implementation instead of handing over a fix.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI prompting file, skipping" };
    }
    const text = String(code);
    if (!TEACHING_MODE.test(text) || !SOLUTION_CODE.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["learning-mode answer writes the solution as code instead of teaching the next step (ai-prompt-teaching-no-code)"],
      suggestion: "Replace the code with an explanation, a tricky test case or review questions for the learner.",
    };
  },
};
