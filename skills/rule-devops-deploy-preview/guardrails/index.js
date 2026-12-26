/** The rules rule-devops-deploy-preview owns, in canonical order. */
import { previewAutoStop } from "./_auto-stop.js";
import { previewEnvsubstWhitelist } from "./_envsubst-whitelist.js";
import { previewListedInArea } from "./_listed-in-area.js";
import { previewNoSecretsSpec } from "./_no-secrets-spec.js";
import { previewNoStaleSkillId } from "./_no-stale-skill-id.js";
import { previewOnStop } from "./_on-stop.js";
import { previewOwnerNamed } from "./_owner-named.js";
import { previewTemplatesParse } from "./_templates-parse.js";
import { previewTemplatesServed } from "./_templates-served.js";
import { previewTodosLabelled } from "./_todos-labelled.js";

export const GUARDRAILS = [
  previewListedInArea,
  previewTemplatesServed,
  previewTemplatesParse,
  previewTodosLabelled,
  previewOwnerNamed,
  previewNoStaleSkillId,
  previewOnStop,
  previewAutoStop,
  previewNoSecretsSpec,
  previewEnvsubstWhitelist,
];
