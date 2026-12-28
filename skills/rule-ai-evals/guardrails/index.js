/** The rules rule-ai-evals owns, in canonical order. */
import { evalErrorAnalysisFirst } from "./_error-analysis-first.js";
import { evalJudgeCalibrated } from "./_judge-calibrated.js";
import { evalBinaryPerFailureMode } from "./_binary-per-failure-mode.js";
import { evalOwnerNamed } from "./_owner-named.js";

export const GUARDRAILS = [evalErrorAnalysisFirst, evalJudgeCalibrated, evalBinaryPerFailureMode, evalOwnerNamed];
