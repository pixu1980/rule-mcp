/** The rules rule-toolchain-eslint owns, in canonical order. */
import { eslintNoEslintrc } from "./_no-eslintrc.js";
import { eslintNoFormattingRules } from "./_no-formatting-rules.js";
import { eslintPresetRequired } from "./_preset-required.js";
import { eslintSuppressionReason } from "./_suppression-reason.js";

export const GUARDRAILS = [eslintNoEslintrc, eslintNoFormattingRules, eslintPresetRequired, eslintSuppressionReason];
