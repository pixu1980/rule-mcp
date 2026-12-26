/** The rules rule-data-validation owns, in canonical order. */
import { validationChecksumRequired } from "./_checksum-required.js";
import { validationUnsourcedPattern } from "./_unsourced-pattern.js";

export const GUARDRAILS = [validationChecksumRequired, validationUnsourcedPattern];
