/** The rules rule-ai-context-engineering owns, in canonical order. */
import { contextBudgetStated } from "./_budget-stated.js";
import { contextCompactionAtThreshold } from "./_compaction-at-threshold.js";
import { contextOwnerNamed } from "./_owner-named.js";
import { contextRetrievalOverPaste } from "./_retrieval-over-paste.js";

export const GUARDRAILS = [contextBudgetStated, contextRetrievalOverPaste, contextCompactionAtThreshold, contextOwnerNamed];
