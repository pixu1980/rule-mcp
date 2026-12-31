/** Labeled pairs for the four rule-ai-context-engineering guardrails. */

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const AI_CONTEXT_ENGINEERING_CORPUS = [
  {
    rule: "context-budget-stated",
    skill: "rule-ai-context-engineering",
    label: "bad",
    fileName: "src/agent/config.ts",
    why: "the delegation decision names no window or token budget",
    code: 'const delegation = { level: "autonomy", goal: "refactor module" };\n',
  },
  {
    rule: "context-budget-stated",
    skill: "rule-ai-context-engineering",
    label: "good",
    fileName: "src/agent/config.ts",
    why: "the delegation states a token budget and context window",
    code: 'const delegation = { level: "autonomy", goal: "refactor module", tokenBudget: 40000, contextWindow: "120k" };\n',
  },
  {
    rule: "context-retrieval-over-paste",
    skill: "rule-ai-context-engineering",
    label: "bad",
    fileName: "src/agent/prompt.ts",
    why: "the whole file is pasted instead of a path and range",
    code: 'const prompt = `File:\\n${readFileSync("src/app.ts", "utf8")}`;\n',
  },
  {
    rule: "context-retrieval-over-paste",
    skill: "rule-ai-context-engineering",
    label: "good",
    fileName: "src/agent/prompt.ts",
    why: "the prompt points at a path and line range",
    code: 'const prompt = "Read src/app.ts lines 10-40 with rule_tool_read before editing.";\n',
  },
  {
    rule: "context-compaction-at-threshold",
    skill: "rule-ai-context-engineering",
    label: "bad",
    fileName: "src/agent/session.ts",
    why: "the long session defines no compaction or handoff threshold",
    code: 'const session = { maxSteps: 50, model: "gpt" };\n',
  },
  {
    rule: "context-compaction-at-threshold",
    skill: "rule-ai-context-engineering",
    label: "good",
    fileName: "src/agent/session.ts",
    why: "the session defines contextLimit and compactAt thresholds",
    code: 'const session = { maxSteps: 50, model: "gpt", contextLimit: 100000, compactAt: 0.8 };\n',
  },
  {
    rule: "context-owner-named",
    skill: "rule-ai-context-engineering",
    label: "bad",
    fileName: "skills/rule-ai-context-engineering/SKILL.md",
    why: "the handoff section delegates the artifact without naming an owner",
    code: "## Compaction, handoff, and starting fresh\n\nWrite a handoff file before the session ends.\n",
  },
  {
    rule: "context-owner-named",
    skill: "rule-ai-context-engineering",
    label: "good",
    fileName: "skills/rule-ai-context-engineering/SKILL.md",
    why: "the section names rule_tool_handoff and rule-process-ai",
    code: "## Compaction, handoff, and starting fresh\n\nHandoff artifacts are owned by rule_tool_handoff and rule-process-ai; compaction advice stays here.\n",
  },
];
