/** Routing prompts added by the rule-ai router plan: one per AI child, none names a skill. */

/** @type {Array<{ prompt: string, expect: string, area: string, note?: string }>} */
export const AI_ROUTING_CORPUS = [
  {
    prompt: "how should I phrase a prompt for an agent",
    expect: "ai-prompting",
    area: "ai",
    note: "routes to prompting without naming the skill",
  },
  {
    prompt: "how do I evaluate whether my llm feature works",
    expect: "ai-evals",
    area: "ai",
    note: "routes to evals without naming the skill",
  },
  {
    prompt: "my context window is full and the session is expensive",
    expect: "ai-context-engineering",
    area: "ai",
    note: "routes to context engineering without naming the skill",
  },
  {
    prompt: "design the harness around the model with tool calling",
    expect: "ai-agent-architecture",
    area: "ai",
    note: "routes to agent architecture without naming the skill",
  },
];
