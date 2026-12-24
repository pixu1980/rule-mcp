/** The rules rule-ui-design-system owns, in canonical order. */
import { uiNoRemoteFont } from "./_no-remote-font.js";
import { uiReducedMotion } from "./_reduced-motion.js";
import { uiReuseSystemComponent } from "./_reuse-system-component.js";
import { uiStatesRequired } from "./_states-required.js";
import { uiTokenNoHardcoded } from "./_token-no-hardcoded.js";
import { uiTokenTwoLevel } from "./_token-two-level.js";

export const GUARDRAILS = [uiTokenNoHardcoded, uiTokenTwoLevel, uiStatesRequired, uiReducedMotion, uiNoRemoteFont, uiReuseSystemComponent];
