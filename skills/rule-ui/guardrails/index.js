/** The rules rule-ui owns, in canonical order. */
import { uiRouterDeadLink } from "./_router-dead-link.js";
import { uiRouterToolName } from "./_router-tool-name.js";
import { uiRouterChildListed } from "./_router-child-listed.js";
import { uiRouterQuickSelection } from "./_router-quick-selection.js";
import { uiRouterNoStaleName } from "./_router-no-stale-name.js";
import { uiRouterTagSingleOwner } from "./_router-tag-single-owner.js";

export const GUARDRAILS = [uiRouterDeadLink, uiRouterToolName, uiRouterChildListed, uiRouterQuickSelection, uiRouterNoStaleName, uiRouterTagSingleOwner];
