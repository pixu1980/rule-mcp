/** The rules rule-platform-desktop owns, in canonical order. */
import { desktopAuxServed } from "./_aux-served.js";
import { desktopNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { desktopNoGhostPlugin } from "./_no-ghost-plugin.js";
import { desktopNoStaleSkillId } from "./_no-stale-skill-id.js";
import { desktopOwnerNamed } from "./_owner-named.js";
import { desktopPlatformMatrix } from "./_platform-matrix.js";

export const GUARDRAILS = [desktopAuxServed, desktopNoDuplicateCoreRules, desktopNoGhostPlugin, desktopNoStaleSkillId, desktopOwnerNamed, desktopPlatformMatrix];
