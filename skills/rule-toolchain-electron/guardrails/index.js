/** The rules rule-toolchain-electron owns, in canonical order. */
import { electronNoNodeIntegration } from "./_no-node-integration.js";
import { electronOwnerNamed } from "./_owner-named.js";
import { electronPreloadMinimal } from "./_preload-minimal.js";
import { electronUpdateSigned } from "./_update-signed.js";
import { electronWebSecurityOn } from "./_web-security-on.js";

export const GUARDRAILS = [electronNoNodeIntegration, electronOwnerNamed, electronPreloadMinimal, electronUpdateSigned, electronWebSecurityOn];
