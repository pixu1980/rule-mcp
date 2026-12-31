/** The rules rule-devops-observability owns, in canonical order. */
import { observabilityBehaviorVersions } from "./_behavior-versions.js";
import { observabilityNoPiiLogged } from "./_no-pii-logged.js";
import { observabilityNoStaleSkillId } from "./_no-stale-skill-id.js";
import { obsHealthEndpoint } from "./_health-endpoint.js";
import { obsNoPiiInLogs } from "./_no-pii-in-logs.js";
import { obsSpanVersioning } from "./_span-versioning.js";
import { obsStructuredLogs } from "./_structured-logs.js";
import { observabilityOwnerNamed } from "./_owner-named.js";
import { observabilityRedactionAtEmission } from "./_redaction-at-emission.js";
import { observabilitySloDefined } from "./_slo-defined.js";

export const GUARDRAILS = [
  observabilityRedactionAtEmission,
  observabilityBehaviorVersions,
  observabilityNoPiiLogged,
  observabilitySloDefined,
  observabilityOwnerNamed,
  observabilityNoStaleSkillId,
  obsHealthEndpoint,
  obsStructuredLogs,
  obsNoPiiInLogs,
  obsSpanVersioning,
];
