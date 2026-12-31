/** Guardrail `preview-auto-stop`: the preview declares an auto_stop_in safety net. */

import { isGitlabCi } from "./_preview-source.js";

export const previewAutoStop = {
  id: "preview-auto-stop",
  label: "Preview declares auto_stop_in safety net",
  description: "An abandoned preview keeps billing until someone notices. Declare environment.auto_stop_in so GitLab stops it automatically.",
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
    const expiry = environment?.auto_stop_in;
    if (typeof expiry === "string" && expiry.trim() !== "") {
      return { pass: true, note: "Environment declares auto_stop_in" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["deploy preview environment has no auto_stop_in expiry"],
      suggestion: "Declare environment.auto_stop_in: 3 days on the deploy job.",
    };
  },
};
