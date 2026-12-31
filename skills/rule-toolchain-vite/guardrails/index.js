/** The rules rule-toolchain-vite owns, in canonical order. */
import { viteHostLocal } from "./_host-local.js";
import { viteNoPublicSecret } from "./_no-public-secret.js";

export const GUARDRAILS = [viteNoPublicSecret, viteHostLocal];
