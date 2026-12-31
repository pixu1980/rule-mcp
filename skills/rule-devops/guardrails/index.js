/** The rules rule-devops owns, in canonical order. */
import { environmentGitignore } from "./_env-gitignore.js";
import { secretDetection } from "./_secret-detection.js";
import { findKnownSecrets } from "./_secret-known-pattern.js";
import { devopsRouterDeadLink } from "./_router-dead-link.js";
import { devopsRouterToolName } from "./_router-tool-name.js";
import { devopsRouterChildListed } from "./_router-child-listed.js";
import { devopsRouterQuickSelection } from "./_router-quick-selection.js";
import { devopsRouterNoStaleName } from "./_router-no-stale-name.js";
import { devopsRouterTagSingleOwner } from "./_router-tag-single-owner.js";
import { ciImageDigestPinned } from "./_ci-image-digest-pinned.js";
import { ciNoSecretEcho } from "./_ci-no-secret-echo.js";
import { ciNoAllowFailure } from "./_ci-no-allow-failure.js";
import { ciProtectedDeploy } from "./_ci-protected-deploy.js";
import { ciProvenance } from "./_ci-provenance.js";

const secretDetectionWithPatterns = {
  ...secretDetection,
  check: (code, context) => secretDetection.check(code, { ...context, findKnownSecrets }),
};

/** Guardrails owned by the devops skill. */
export const GUARDRAILS = [
  environmentGitignore,
  secretDetectionWithPatterns,
  devopsRouterDeadLink,
  devopsRouterToolName,
  devopsRouterChildListed,
  devopsRouterQuickSelection,
  devopsRouterNoStaleName,
  devopsRouterTagSingleOwner,
  ciImageDigestPinned,
  ciNoSecretEcho,
  ciNoAllowFailure,
  ciProtectedDeploy,
  ciProvenance,
];
