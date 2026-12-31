/** The rules rule-ai-agent-architecture owns, in canonical order. */
import { agentLoopBeforeGraph } from "./_loop-before-graph.js";
import { agentLoopHasExit } from "./_loop-has-exit.js";
import { agentOwnerNamed } from "./_owner-named.js";
import { aiCallTimeout } from "./_call-timeout.js";
import { aiEvalPresence } from "./_eval-presence.js";
import { aiMaxTokens } from "./_max-tokens.js";
import { aiMcpTokenValidation } from "./_mcp-token-validation.js";
import { aiNoSecretsInPrompt } from "./_no-secrets-in-prompt.js";
import { aiOutputValidated } from "./_output-validated.js";
import { aiToolSchema } from "./_tool-schema.js";
import { aiTraceSpan } from "./_trace-span.js";

export const GUARDRAILS = [
  aiToolSchema,
  aiCallTimeout,
  aiMaxTokens,
  aiOutputValidated,
  aiNoSecretsInPrompt,
  aiTraceSpan,
  aiEvalPresence,
  aiMcpTokenValidation,
  agentLoopHasExit,
  agentLoopBeforeGraph,
  agentOwnerNamed,
];
