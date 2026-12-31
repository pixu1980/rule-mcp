/** Guardrail `router-tool-name`: concrete rule tools resolve; rule_tool_<skill> placeholder is tolerated. */

import { isProcessRouter } from "./_process-source.js";

const TOOL = /`(rule_tool_[a-z0-9_]+)`/gu;

export const processRouterToolName = {
  id: "router-tool-name",
  label: "Router names tools from the registry",
  description: "A concrete tool name the registry does not know sends the reader to a missing tool; the rule_tool_<skill> placeholder form is allowed.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isProcessRouter(fileName)) {
      return { pass: true, note: "Not the process router guide, skipping" };
    }
    const text = String(code);
    if (Array.isArray(context?.toolNames) && context.toolNames.length > 0) {
      const known = new Set(context.toolNames);
      const unknown = [];
      for (const match of text.matchAll(TOOL)) {
        if (match[1] === "rule_tool_") continue;
        if (!known.has(match[1])) unknown.push(match[1]);
      }
      if (unknown.length === 0) return { pass: true, failCount: 0, detail: [] };
      return {
        pass: false,
        failCount: unknown.length,
        detail: [...new Set(unknown)].map((name) => `tool name ${name} is unknown to the registry`),
        suggestion: "Use a real rule_tool_<name> or the rule_tool_<skill> placeholder form.",
      };
    }
    const fallback = context?.helpers?.router?.unknownToolNames(text, context?.fileList) ?? [];
    if (fallback.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: fallback.length,
      detail: fallback,
      suggestion: "Use a real rule_tool_<name> or the rule_tool_<skill> placeholder form.",
    };
  },
};
