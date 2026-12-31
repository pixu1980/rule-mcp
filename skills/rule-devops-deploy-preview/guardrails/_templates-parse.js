/** Guardrail `preview-templates-parse`: templates are valid YAML. */

import { isGitlabCi, isYamlFile } from "./_preview-source.js";

export const previewTemplatesParse = {
  id: "preview-templates-parse",
  label: "Templates parse as YAML",
  description: "A YAML typo in a shipped template reaches a merge request before a reviewer sees it. Parse the template with a real YAML parser and fail the gate.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isYamlFile(fileName)) {
      return { pass: true, note: "Not a YAML template, skipping" };
    }
    if (isGitlabCi(fileName) && !String(code).includes("stages:")) {
      return { pass: true, note: "Not a preview CI template, skipping" };
    }
    try {
      context.helpers.parseYaml(String(code));
    } catch (error) {
      return {
        pass: false,
        failCount: 1,
        detail: [`template does not parse as YAML: ${error.message}`],
        suggestion: "Fix the YAML syntax so the template parses cleanly.",
      };
    }
    return { pass: true, note: "Template parses as YAML" };
  },
};
