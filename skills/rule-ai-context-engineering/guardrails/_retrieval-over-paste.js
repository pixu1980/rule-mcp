/** Guardrail `context-retrieval-over-paste`: point at a path and range instead of pasting a file. */

import { isJsFile } from "./_ai-context-source.js";

const PASTE = /\$\{\s*readFileSync\s*\(|\+\s*readFileSync\s*\(|(?:prompt|context|message)[\s\S]{0,100}readFileSync\s*\(/u;

export const contextRetrievalOverPaste = {
  id: "context-retrieval-over-paste",
  label: "Retrieve by path and range instead of pasting files",
  description: "Pasting a whole file spends thousands of tokens and ages silently; put the path and range in context and let retrieval fetch the matching section.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI context file, skipping" };
    }
    const match = PASTE.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["whole file pasted into context; point at a path and range instead (context-retrieval-over-paste)"],
      suggestion: "Reference the file path and line range (rule_tool_read) instead of embedding readFileSync output in the prompt.",
    };
  },
};
