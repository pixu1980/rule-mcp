/** The rules rule-ai-prompting owns, in canonical order. */
import { aiPromptPointsNotPastes } from "./_points-not-pastes.js";
import { aiPromptTeachingNoCode } from "./_teaching-no-code.js";
import { aiPromptOutputReviewed } from "./_output-reviewed.js";
import { aiPromptOwnerNamed } from "./_owner-named.js";

export const GUARDRAILS = [aiPromptPointsNotPastes, aiPromptTeachingNoCode, aiPromptOutputReviewed, aiPromptOwnerNamed];
