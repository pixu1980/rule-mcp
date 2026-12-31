/** The rules rule-platform-auth owns, in canonical order. */
import { authDatedClaims } from "./_dated-claims.js";
import { authMatrixSingleSource } from "./_matrix-single-source.js";
import { authNoDuplicateSecurityRules } from "./_no-duplicate-security-rules.js";
import { authNoStaleSkillId } from "./_no-stale-skill-id.js";
import { authOwnerNamed } from "./_owner-named.js";
import { authReachable } from "./_reachable.js";

export const GUARDRAILS = [authDatedClaims, authMatrixSingleSource, authNoDuplicateSecurityRules, authNoStaleSkillId, authOwnerNamed, authReachable];
