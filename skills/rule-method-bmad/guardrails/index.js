/** The rules rule-method-bmad owns, in canonical order. */
import { bmadDualScaffold } from "./_dual-scaffold.js";
import { bmadExpansionCurrent } from "./_expansion-current.js";
import { bmadInstallStale } from "./_install-stale.js";

export const GUARDRAILS = [bmadExpansionCurrent, bmadInstallStale, bmadDualScaffold];
