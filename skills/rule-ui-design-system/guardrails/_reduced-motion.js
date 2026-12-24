/** Guardrail `ui-reduced-motion`: animation or transition has a reduced-motion path. */
import { guard } from "./_scope.js";

const ID = "ui-reduced-motion";
const MOTION = /(?:^|[\s;{])(?:animation|transition)(?:-[a-z-]+)?\s*:/iu;

export const uiReducedMotion = {
  id: ID,
  label: "Animation and transition respect prefers-reduced-motion",
  description: "Any CSS under src/ with an animation or transition needs a prefers-reduced-motion media query that removes or replaces the motion.",
  check: (code, context) => {
    const skip = guard(code, context, ID);

    if (skip) {
      return skip;
    }

    const body = String(code);

    if (!MOTION.test(body)) {
      return { pass: true, note: "No animation or transition, skipping" };
    }

    if (/prefers-reduced-motion/iu.test(body)) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["animation or transition with no prefers-reduced-motion query"],
      suggestion: "Add @media (prefers-reduced-motion: reduce) with animation/transition: none or an instant state change.",
    };
  },
};
