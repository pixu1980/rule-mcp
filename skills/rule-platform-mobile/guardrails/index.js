/** The rules rule-platform-mobile owns, in canonical order. */
import { mobileNoStaleSkillId } from "./_no-stale-skill-id.js";
import { mobileNoWebOnlyApi } from "./_no-web-only-api.js";
import { mobileOwnerNamed } from "./_owner-named.js";
import { mobileTestRunner } from "./_test-runner.js";

export const GUARDRAILS = [mobileNoStaleSkillId, mobileNoWebOnlyApi, mobileOwnerNamed, mobileTestRunner];
