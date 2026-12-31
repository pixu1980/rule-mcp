/** The rules rule-platform-web owns, in canonical order. */
import { platformBudgetSingleSource } from "./_budget-single-source.js";
import { platformNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { platformNoSecondChooser } from "./_no-second-chooser.js";
import { platformNoStaleSkillId } from "./_no-stale-skill-id.js";
import { platformOwnerNamed } from "./_owner-named.js";
import { platformScaffoldHeading } from "./_scaffold-heading.js";

export const GUARDRAILS = [platformBudgetSingleSource, platformNoDuplicateCoreRules, platformNoSecondChooser, platformNoStaleSkillId, platformOwnerNamed, platformScaffoldHeading];
