/** The rules rule-backend-security owns, in canonical order. */
import { authLogRedaction } from "./_auth-log-redaction.js";
import { securityAuthzPerRoute } from "./_authz-per-route.js";
import { bodySizeLimit } from "./_body-size-limit.js";
import { cookieSecurityFlags } from "./_cookie-security-flags.js";
import { csrfStateChange } from "./_csrf-state-change.js";
import { envValidationAtBoot } from "./_env-validation-at-boot.js";
import { jwtAlgNoneBanned } from "./_jwt-alg-none-banned.js";
import { jwtVerifyNotDecode } from "./_jwt-verify-not-decode.js";
import { noDynamicCodeExecution } from "./_no-dynamic-code-execution.js";
import { securityOwnerNamed } from "./_owner-named.js";
import { paginationMaxLimit } from "./_pagination-max-limit.js";
import { prototypePollutionGuard } from "./_prototype-pollution-guard.js";
import { securityRateLimitAuth } from "./_rate-limit-auth.js";
import { securitySessionRevoked } from "./_session-revoked.js";
import { ssrfAllowlist } from "./_ssrf-allowlist.js";
import { securityVerifyNotParse } from "./_verify-not-parse.js";

export const GUARDRAILS = [
  securityVerifyNotParse,
  securityAuthzPerRoute,
  securitySessionRevoked,
  securityRateLimitAuth,
  securityOwnerNamed,
  jwtVerifyNotDecode,
  jwtAlgNoneBanned,
  cookieSecurityFlags,
  csrfStateChange,
  authLogRedaction,
  noDynamicCodeExecution,
  prototypePollutionGuard,
  ssrfAllowlist,
  bodySizeLimit,
  paginationMaxLimit,
  envValidationAtBoot,
];
