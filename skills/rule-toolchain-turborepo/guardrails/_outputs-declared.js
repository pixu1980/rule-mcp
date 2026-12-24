/** Guardrail `turbo-outputs-declared`: a cacheable task declares its outputs. */
import { parseTurboConfig, tasksOf } from "./_config.js";

export const turboOutputsDeclared = {
  id: "turbo-outputs-declared",
  label: "Cacheable tasks declare outputs",
  description:
    "Turborepo restores only the files a task declared in outputs. A cacheable task with no outputs key restores nothing, so declare outputs or write an empty list for a log-only task.",
  check: (code, context) => {
    const config = parseTurboConfig(code, context);

    if (!config) {
      return { pass: true, note: "Not a turbo config, skipping" };
    }

    const offenders = [];

    for (const [name, task] of Object.entries(tasksOf(config))) {
      if (!task || typeof task !== "object" || task.cache === false) {
        continue;
      }

      if (!Object.hasOwn(task, "outputs")) {
        offenders.push(`${name}: cacheable task has no outputs key`);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders,
      suggestion: "Add outputs to the task (use [] when it only caches logs) or set cache: false.",
    };
  },
};
