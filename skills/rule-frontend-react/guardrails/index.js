/** The rules rule-frontend-react owns, in canonical order. */
import { reactAuxServed } from "./_aux-served.js";
import { reactCssModulesConsistent } from "./_css-modules-consistent.js";
import { reactGuardrailIdsReal } from "./_guardrail-ids-real.js";
import { reactHooksRules } from "./_react-hooks-rules.js";
import { reactNoClassname } from "./_react-no-classname.js";
import { reactNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { reactScaffoldTerminated } from "./_scaffold-terminated.js";

export const GUARDRAILS = [reactHooksRules, reactNoClassname, reactGuardrailIdsReal, reactCssModulesConsistent, reactScaffoldTerminated, reactAuxServed, reactNoDuplicateCoreRules];
