/** Guardrail `preview-on-stop`: the preview environment names its cleanup job. */

import { isGitlabCi } from "./_preview-source.js";

export const previewOnStop = {
  id: "preview-on-stop",
  label: "Preview environment declares on_stop",
  description: "A deploy preview must declare an on_stop cleanup job so GitLab can destroy the app when the environment stops.",
  check: (code, context) => {
    if (!isGitlabCi(context?.fileName)) {
      return { pass: true, note: "Not a GitLab CI template, skipping" };
    }
    let parsed;
    try {
      parsed = context.helpers.parseYaml(String(code));
    } catch {
      return { pass: true, note: "YAML does not parse, skipped here" };
    }
    const environment = parsed?.deploy_review_app?.environment ?? parsed?.environment;
    const target = environment?.on_stop;
    if (typeof target === "string" && target.trim() !== "") {
      return { pass: true, note: "Environment declares on_stop" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["deploy preview environment has no on_stop target"],
      suggestion: "Declare environment.on_stop: stop_review_app on the deploy job.",
    };
  },
};
