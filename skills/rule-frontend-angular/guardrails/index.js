/** The rules rule-frontend-angular owns, in canonical order. */
import { angularNoNgclass } from "./_angular-no-ngclass.js";
import { angularAuxServed } from "./_aux-served.js";
import { angularCssModulesConsistent } from "./_css-modules-consistent.js";
import { angularGuardrailIdsReal } from "./_guardrail-ids-real.js";
import { angularNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { angularNoNgmodule } from "./_no-ngmodule.js";
import { angularScaffoldTerminated } from "./_scaffold-terminated.js";

export const GUARDRAILS = [
  angularNoNgclass,
  angularNoNgmodule,
  angularGuardrailIdsReal,
  angularCssModulesConsistent,
  angularScaffoldTerminated,
  angularAuxServed,
  angularNoDuplicateCoreRules,
];
