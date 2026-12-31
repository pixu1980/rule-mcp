/** Guardrail `agent-loop-before-graph`: a graph or orchestration earns its complexity after a measured loop failure. */

import { isJsFile } from "./_ai-agent-source.js";

const GRAPH = /\bStateGraph\b|new\s+Graph\s*\(|\baddNode\s*\(|\bgraph\.invoke\s*\(|langgraph|multi-?agent|orchestrat(?:ion|or)\b/iu;
const MEASURED = /baseline|benchmark|measured|measurement|step cap|loop failed|loop failure|\beval\b|failure rate/iu;

export const agentLoopBeforeGraph = {
  id: "agent-loop-before-graph",
  label: "Graphs follow a measured loop failure",
  description: "A graph fixes the work shape in advance; introduce it only after the simpler loop fails a measured case, and note the evidence.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!GRAPH.test(text) || MEASURED.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["graph or multi-agent orchestration introduced with no measured loop failure (agent-loop-before-graph)"],
      suggestion: "Start with a simple tool loop; add a graph only with a recorded loop failure baseline that justifies it.",
    };
  },
};
