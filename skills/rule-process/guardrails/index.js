/** The rules rule-process owns, in canonical order. */
import { processRouterDeadLink } from "./_router-dead-link.js";
import { processRouterToolName } from "./_router-tool-name.js";
import { processRouterChildListed } from "./_router-child-listed.js";
import { processRouterQuickSelection } from "./_router-quick-selection.js";
import { processRouterNoStaleName } from "./_router-no-stale-name.js";
import { processRouterTagSingleOwner } from "./_router-tag-single-owner.js";

export const GUARDRAILS = [
  processRouterDeadLink,
  processRouterToolName,
  processRouterChildListed,
  processRouterQuickSelection,
  processRouterNoStaleName,
  processRouterTagSingleOwner,
];
