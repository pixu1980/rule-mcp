/** The rules rule-styleguide-comments owns, in canonical order. */
import { commentDeprecatedSuccessor } from "./_deprecated-successor.js";
import { commentLicenseHeader } from "./_license-header.js";
import { commentNoBareMarker } from "./_bare-marker.js";
import { commentSuppressionReason } from "./_suppression-reason.js";
import { noCommentedOutCode } from "./_no-commented-out-code.js";
import { noFutureUseCode } from "./_no-future-use-code.js";
import { jsCommentNoHistory } from "./_no-history.js";
import { jsdocRequired } from "./_jsdoc-required.js";

export const GUARDRAILS = [
  commentDeprecatedSuccessor,
  commentLicenseHeader,
  commentNoBareMarker,
  commentSuppressionReason,
  noCommentedOutCode,
  noFutureUseCode,
  jsCommentNoHistory,
  jsdocRequired,
];
