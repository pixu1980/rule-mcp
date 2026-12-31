/** Guardrail `context-compaction-at-threshold`: a long session defines a compaction or handoff point. */

import { isJsFile } from "./_ai-context-source.js";

const SESSION = /\bsession\s*=\s*\{|maxSteps\s*:|max_iterations\s*:/u;
const THRESHOLD = /compact|handoff|contextLimit|context_limit|threshold|summariz/iu;

export const contextCompactionAtThreshold = {
  id: "context-compaction-at-threshold",
  label: "Long sessions define a compaction threshold",
  description: "A session with no compaction or handoff point grows until the window degrades or overflows. Define when to compact or hand off.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI context file, skipping" };
    }
    const text = String(code);
    if (!SESSION.test(text) || THRESHOLD.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["long session has no compaction or handoff point defined (context-compaction-at-threshold)"],
      suggestion: "Add compactAt/contextLimit thresholds or a handoff trigger to the session config.",
    };
  },
};
