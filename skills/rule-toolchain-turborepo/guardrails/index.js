/** The rules rule-toolchain-turborepo owns, in canonical order. */
import { turboDevNotCached } from "./_dev-not-cached.js";
import { turboEnvNoSecrets } from "./_env-no-secrets.js";
import { turboOutputsDeclared } from "./_outputs-declared.js";
import { turboTasksKey } from "./_tasks-key.js";

export const GUARDRAILS = [turboTasksKey, turboOutputsDeclared, turboDevNotCached, turboEnvNoSecrets];
