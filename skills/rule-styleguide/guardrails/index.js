/** The rules rule-styleguide owns, in canonical order. */
import { styleguideRouterDeadLink } from "./_router-dead-link.js";
import { styleguideRouterToolName } from "./_router-tool-name.js";
import { styleguideRouterChildListed } from "./_router-child-listed.js";
import { styleguideRouterQuickSelection } from "./_router-quick-selection.js";
import { styleguideRouterNoStaleName } from "./_router-no-stale-name.js";
import { styleguideRouterTagSingleOwner } from "./_router-tag-single-owner.js";

export const GUARDRAILS = [
  styleguideRouterDeadLink,
  styleguideRouterToolName,
  styleguideRouterChildListed,
  styleguideRouterQuickSelection,
  styleguideRouterNoStaleName,
  styleguideRouterTagSingleOwner,
];
