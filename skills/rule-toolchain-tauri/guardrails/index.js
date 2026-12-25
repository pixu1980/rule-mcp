/** The rules rule-toolchain-tauri owns, in canonical order. */
import { tauriCommandAllowlisted } from "./_command-allowlisted.js";
import { tauriCspConfigured } from "./_csp-configured.js";
import { tauriOwnerNamed } from "./_owner-named.js";
import { tauriUpdateSigned } from "./_update-signed.js";

export const GUARDRAILS = [tauriCommandAllowlisted, tauriCspConfigured, tauriOwnerNamed, tauriUpdateSigned];
