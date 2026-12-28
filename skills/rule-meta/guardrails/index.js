/** The rules rule-meta owns, in canonical order. */
import { metaRouterDeadLink } from "./_router-dead-link.js";
import { metaRouterToolName } from "./_router-tool-name.js";
import { metaRouterChildListed } from "./_router-child-listed.js";
import { metaRouterQuickSelection } from "./_router-quick-selection.js";
import { metaRouterNoStaleName } from "./_router-no-stale-name.js";
import { metaRouterTagSingleOwner } from "./_router-tag-single-owner.js";
import { metaRouterNoUnsupportedPlatform } from "./_router-no-unsupported-platform.js";
import { metaPublicEnvSecret } from "./_meta-public-env-secret.js";
import { metaServerDataLeak } from "./_meta-server-data-leak.js";
import { metaHydrationSafe } from "./_hydration-safe.js";
import { metaRouteValidation } from "./_meta-route-validation.js";

export const GUARDRAILS = [
  metaRouterDeadLink,
  metaRouterToolName,
  metaRouterChildListed,
  metaRouterQuickSelection,
  metaRouterNoStaleName,
  metaRouterTagSingleOwner,
  metaRouterNoUnsupportedPlatform,
  metaPublicEnvSecret,
  metaServerDataLeak,
  metaHydrationSafe,
  metaRouteValidation,
];
