/** Guardrail `ai-trace-span`: generations emit a trace span. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: OpenTelemetry GenAI semantic conventions.
const MODEL_CALL = /\.(?:chat\.completions\.create|responses\.create|generate|generateContent|invokeModel)\s*\(/u;
const SPAN = /startSpan|startActiveSpan|withSpan|span\.|tracer\.|trace\.start|@opentelemetry/iu;

export const aiTraceSpan = {
  id: "ai-trace-span",
  label: "Generations emit a trace span",
  description: "A generation with no span leaves latency, token use and downstream failure invisible (OpenTelemetry GenAI conventions).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!MODEL_CALL.test(text) || SPAN.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["model generation emits no trace span (ai-trace-span)"],
      suggestion: "Wrap the generation in a tracer.startActiveSpan span with model/operation attributes.",
    };
  },
};
