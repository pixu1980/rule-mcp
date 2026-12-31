/** Guardrail `rspack-no-experiments-css`: experiments.css is removed in Rspack 2.x. */
import { blockOf, hasKey, isJsConfig } from "./_config.js";

export const rspackNoExperimentsCss = {
  id: "rspack-no-experiments-css",
  label: "No experiments.css flag",
  description: "Rspack 2.x removed experiments.css; CSS is available by default and module.rules selects type css, css/auto, css/module or css/global.",
  check: (code, context) => {
    if (!isJsConfig(context)) {
      return { pass: true, note: "Not a JS config, skipping" };
    }

    const experiments = blockOf(String(code), "experiments");

    if (!experiments || !hasKey(experiments, "css")) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["experiments.css is removed in 2.x"],
      suggestion: 'Delete experiments.css and add a module.rules entry with type: "css/auto" (or css, css/module, css/global).',
    };
  },
};
