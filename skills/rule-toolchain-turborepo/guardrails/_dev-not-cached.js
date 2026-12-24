/** Guardrail `turbo-dev-not-cached`: a persistent task sets cache false. */
import { parseTurboConfig, tasksOf } from "./_config.js";

export const turboDevNotCached = {
  id: "turbo-dev-not-cached",
  label: "Persistent tasks are not cached",
  description:
    "A persistent task is a long-running dev server that never produces cacheable outputs; cache: false beside persistent: true keeps Turborepo from waiting on or caching it.",
  check: (code, context) => {
    const config = parseTurboConfig(code, context);

    if (!config) {
      return { pass: true, note: "Not a turbo config, skipping" };
    }

    const offenders = [];

    for (const [name, task] of Object.entries(tasksOf(config))) {
      if (!task || typeof task !== "object" || task.persistent !== true) {
        continue;
      }

      if (task.cache !== false) {
        offenders.push(`${name}: persistent task is cacheable`);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders,
      suggestion: "Set cache: false beside persistent: true on the dev task.",
    };
  },
};
