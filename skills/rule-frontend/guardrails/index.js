/** The rules rule-frontend owns, in canonical order. */
import { frontendRouterDeadLink } from "./_router-dead-link.js";
import { frontendRouterToolName } from "./_router-tool-name.js";
import { frontendRouterChildListed } from "./_router-child-listed.js";
import { frontendRouterQuickSelection } from "./_router-quick-selection.js";
import { frontendRouterNoStaleName } from "./_router-no-stale-name.js";
import { frontendRouterTagSingleOwner } from "./_frontend-tag-single-owner.js";
import { frontendNoCrossAreaRows } from "./_frontend-no-cross-area-rows.js";
import { frontendXssSinkSanitized } from "./_xss-sink-sanitized.js";
import { frontendFeListKey } from "./_fe-list-key.js";
import { frontendFeEffectCleanup } from "./_fe-effect-cleanup.js";
import { frontendCeValid } from "./_ce-valid.js";

export const GUARDRAILS = [
  frontendRouterDeadLink,
  frontendRouterToolName,
  frontendRouterChildListed,
  frontendRouterQuickSelection,
  frontendRouterNoStaleName,
  frontendRouterTagSingleOwner,
  frontendNoCrossAreaRows,
  frontendXssSinkSanitized,
  frontendFeListKey,
  frontendFeEffectCleanup,
  frontendCeValid,
];
