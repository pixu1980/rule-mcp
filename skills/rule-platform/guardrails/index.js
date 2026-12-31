/** The rules rule-platform owns, in canonical order. */
import { platformRouterDeadLink } from "./_router-dead-link.js";
import { platformRouterToolName } from "./_router-tool-name.js";
import { platformRouterChildListed } from "./_router-child-listed.js";
import { platformRouterQuickSelection } from "./_router-quick-selection.js";
import { platformRouterNoStaleName } from "./_router-no-stale-name.js";
import { platformRouterTagSingleOwner } from "./_router-tag-single-owner.js";
import { platformRouterNoUnsupportedPlatform } from "./_router-no-unsupported-platform.js";

export const GUARDRAILS = [
  platformRouterDeadLink,
  platformRouterToolName,
  platformRouterChildListed,
  platformRouterQuickSelection,
  platformRouterNoStaleName,
  platformRouterTagSingleOwner,
  platformRouterNoUnsupportedPlatform,
];
