/** Guardrail `turbo-env-no-secrets`: secret-looking names stay out of env and globalEnv. */
import { parseTurboConfig, tasksOf } from "./_config.js";

/** A name that looks like a credential rather than a public setting. */
const SECRET = /(?:SECRET|TOKEN|PASSWORD|PASSWD|CREDENTIAL|PRIVATE|API_KEY|ACCESS_KEY|AUTH(?:_|$))/iu;

export const turboEnvNoSecrets = {
  id: "turbo-env-no-secrets",
  label: "No secret-looking names in env or globalEnv",
  description:
    "Names in env and globalEnv contribute to the task hash. A credential in that list is hashed as an input; move it to passThroughEnv or globalPassThroughEnv so it is available without entering the cache key.",
  check: (code, context) => {
    const config = parseTurboConfig(code, context);

    if (!config) {
      return { pass: true, note: "Not a turbo config, skipping" };
    }

    const offenders = [];
    const lists = [["globalEnv", Array.isArray(config.globalEnv) ? config.globalEnv : []]];

    for (const [name, task] of Object.entries(tasksOf(config))) {
      if (task && typeof task === "object" && Array.isArray(task.env)) {
        lists.push([`tasks.${name}.env`, task.env]);
      }
    }

    for (const [where, entries] of lists) {
      for (const entry of entries) {
        if (typeof entry === "string" && SECRET.test(entry)) {
          offenders.push(`${where}: ${entry}`);
        }
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Move the credential to passThroughEnv/globalPassThroughEnv instead of env/globalEnv.",
    };
  },
};
