/** The rules rule-backend owns, in canonical order. */
import { corsExplicit } from "./_cors-explicit.js";
import { errorExposure } from "./_error-exposure.js";
import { helmetHeaders } from "./_helmet-headers.js";
import { inputValidation } from "./_input-validation.js";
import { rateLimiting } from "./_rate-limiting.js";
import { sqlInjection } from "./_sql-injection.js";
import { backendRouterDeadLink } from "./_router-dead-link.js";
import { backendRouterToolName } from "./_router-tool-name.js";
import { backendRouterChildListed } from "./_router-child-listed.js";
import { backendRouterQuickSelection } from "./_router-quick-selection.js";
import { backendRouterNoStaleName } from "./_router-no-stale-name.js";
import { backendRouterTagSingleOwner } from "./_router-tag-single-owner.js";
import { backendNoCrossAreaRows } from "./_backend-no-cross-area-rows.js";

export const GUARDRAILS = [
  corsExplicit,
  errorExposure,
  helmetHeaders,
  inputValidation,
  rateLimiting,
  sqlInjection,
  backendRouterDeadLink,
  backendRouterToolName,
  backendRouterChildListed,
  backendRouterQuickSelection,
  backendRouterNoStaleName,
  backendRouterTagSingleOwner,
  backendNoCrossAreaRows,
];
