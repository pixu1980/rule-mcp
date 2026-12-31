/** The rules rule-toolchain owns, in canonical order. */
import { bundlerDevNotExposed } from "./_bundler-dev-not-exposed.js";
import { bundlerIoDeclared } from "./_bundler-io-declared.js";
import { bundlerNoPublicSecret } from "./_bundler-no-public-secret.js";
import { bundlerSourcemapPolicy } from "./_bundler-sourcemap-policy.js";
import { bundlerTargetDeclared } from "./_bundler-target-declared.js";
import { toolchainRouterDeadLink } from "./_router-dead-link.js";
import { toolchainRouterToolName } from "./_router-tool-name.js";
import { toolchainRouterChildListed } from "./_router-child-listed.js";
import { toolchainRouterQuickSelection } from "./_router-quick-selection.js";
import { toolchainRouterNoStaleName } from "./_router-no-stale-name.js";
import { toolchainRouterTagSingleOwner } from "./_router-tag-single-owner.js";

/** The family and router rules, in canonical order. */
export const GUARDRAILS = [
  bundlerNoPublicSecret,
  bundlerDevNotExposed,
  bundlerTargetDeclared,
  bundlerIoDeclared,
  bundlerSourcemapPolicy,
  toolchainRouterDeadLink,
  toolchainRouterToolName,
  toolchainRouterChildListed,
  toolchainRouterQuickSelection,
  toolchainRouterNoStaleName,
  toolchainRouterTagSingleOwner,
];
