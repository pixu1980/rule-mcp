/** The rules rule-ai owns, in canonical order. */
import { routerDeadLink } from "./_router-dead-link.js";
import { routerToolName } from "./_router-tool-name.js";
import { routerChildListed } from "./_router-child-listed.js";
import { routerQuickSelection } from "./_router-quick-selection.js";
import { routerNoStaleName } from "./_router-no-stale-name.js";
import { routerNoStalePackage } from "./_router-no-stale-package.js";
import { routerAiFloorReachable } from "./_router-ai-floor-reachable.js";

export const GUARDRAILS = [routerDeadLink, routerToolName, routerChildListed, routerQuickSelection, routerNoStaleName, routerNoStalePackage, routerAiFloorReachable];
