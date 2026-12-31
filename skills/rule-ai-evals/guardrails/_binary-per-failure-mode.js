/** Guardrail `eval-binary-per-failure-mode`: one judge scores one failure mode with binary output. */

import { isJsFile } from "./_ai-evals-source.js";

const NON_BINARY =
  /\blikert\b|\bratingScale\b|\brating_scale\b|\bscale\s*:\s*["']?(?:1\s*-\s*5|[1-5]\s*(?:-|to)\s*[1-5]|[1-5]\s*point)|\bscore\s*:\s*["']?(?:[1-5]|likert)|\b[1-5]\s*-\s*(?:point\s*)?scale\b/iu;
const MULTI_MODE = /\bfailureModes\s*:\s*\[[^\]]*,[^\]]*\]/u;

export const evalBinaryPerFailureMode = {
  id: "eval-binary-per-failure-mode",
  label: "One judge, one failure mode, binary output",
  description: "A judge scoring several failure modes on one scale gives a number nobody can act on. Use one judge per failure mode with a binary Pass/Fail decision.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI evals file, skipping" };
    }
    const text = String(code);
    const violates = NON_BINARY.test(text) || (MULTI_MODE.test(text) && /\b(?:judge|score|scale)\b/iu.test(text));
    if (!violates) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["judge scores multiple failure modes on a non-binary scale; use one binary judge per failure mode (eval-binary-per-failure-mode)"],
      suggestion: "Split the judge per failure mode and return Pass or Fail with a one-line reason.",
    };
  },
};
