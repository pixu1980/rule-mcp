/** The rules rule-process-code-review owns, in canonical order. */
import { reviewEvidenceResolves } from "./_evidence-resolves.js";
import { reviewFindingTable } from "./_finding-table.js";
import { reviewPrTemplate } from "./_pr-template.js";
import { reviewSeverityLadder } from "./_severity-ladder.js";

export const GUARDRAILS = [reviewPrTemplate, reviewFindingTable, reviewSeverityLadder, reviewEvidenceResolves];
