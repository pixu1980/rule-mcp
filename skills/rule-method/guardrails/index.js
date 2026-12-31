/** The rules rule-method owns, in canonical order. */
import { methodOutputNotInSrc } from "./_output-not-in-src.js";
import { methodSingleFramework } from "./_single-framework.js";

export const GUARDRAILS = [methodSingleFramework, methodOutputNotInSrc];
