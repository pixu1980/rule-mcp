/** Guardrail `router-tool-name`: A tool name the registry does not know sends the reader to a tool that does not exist. */

import { isStyleguideRouter } from "./_styleguide-source.js";

export const styleguideRouterToolName = {
  id: "router-tool-name",
  label: "Router names tools from the registry",
  description: "A tool name the registry does not know sends the reader to a tool that does not exist.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isStyleguideRouter(fileName)) {
      return { pass: true, note: "Not the styleguide router guide, skipping" };
    }
    const issues = context.helpers.router.unknownToolNames(String(code), context?.fileList);
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Use a tool name from the registry.",
    };
  },
};
