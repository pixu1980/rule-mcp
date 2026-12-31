/** The rules rule-toolchain-parcel owns, in canonical order. */
import { parcelEnvAllowlist } from "./_env-allowlist.js";
import { parcelNoClientSecretEnv } from "./_no-client-secret-env.js";

export const GUARDRAILS = [parcelEnvAllowlist, parcelNoClientSecretEnv];
