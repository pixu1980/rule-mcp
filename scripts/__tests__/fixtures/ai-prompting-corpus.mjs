/** Labeled pairs for the four rule-ai-prompting guardrails. */

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const AI_PROMPTING_CORPUS = [
  {
    rule: "ai-prompt-points-not-pastes",
    skill: "rule-ai-prompting",
    label: "bad",
    fileName: "src/prompt/builder.ts",
    why: "a whole file is pasted into the prompt where a path and range would do",
    code: 'const prompt = `Review this file:\n${readFileSync("src/app.ts", "utf8")}`;\n',
  },
  {
    rule: "ai-prompt-points-not-pastes",
    skill: "rule-ai-prompting",
    label: "good",
    fileName: "src/prompt/builder.ts",
    why: "the prompt points at a path and line range",
    code: 'const prompt = "Read src/app.ts lines 1-80 with rule_tool_read, then review it.";\n',
  },
  {
    rule: "ai-prompt-teaching-no-code",
    skill: "rule-ai-prompting",
    label: "bad",
    fileName: "src/agent/tutor.ts",
    why: "a learning-mode answer writes the solution as code",
    code: 'const answer = { learningMode: true, response: "```ts\nexport function solve() { return 1; }\n```" };\n',
  },
  {
    rule: "ai-prompt-teaching-no-code",
    skill: "rule-ai-prompting",
    label: "good",
    fileName: "src/agent/tutor.ts",
    why: "a learning-mode answer explains and asks the learner for the next step",
    code: 'const answer = { learningMode: true, response: "Explain why this approach uses a queue; ask the learner for the next step." };\n',
  },
  {
    rule: "ai-prompt-output-reviewed",
    skill: "rule-ai-prompting",
    label: "bad",
    fileName: "src/agent/merge.ts",
    why: "generated output is auto-merged with no review step named",
    code: 'const config = { autoMerge: true, generatedCode: "patch" };\n',
  },
  {
    rule: "ai-prompt-output-reviewed",
    skill: "rule-ai-prompting",
    label: "good",
    fileName: "src/agent/merge.ts",
    why: "the config requires human review before merge",
    code: 'const config = { autoMerge: false, review: "human review before merge", guardrails: true };\n',
  },
  {
    rule: "ai-prompt-owner-named",
    skill: "rule-ai-prompting",
    label: "bad",
    fileName: "skills/rule-ai-prompting/SKILL.md",
    why: "the lifecycle section delegates without naming an owner",
    code: "## When to stop prompting\n\nStop after three tries and read the code.\n",
  },
  {
    rule: "ai-prompt-owner-named",
    skill: "rule-ai-prompting",
    label: "good",
    fileName: "skills/rule-ai-prompting/SKILL.md",
    why: "the section names rule-process-ai as the lifecycle owner",
    code: "## When to stop prompting\n\nStop after three tries; the lifecycle is owned by rule-process-ai.\n",
  },
];
