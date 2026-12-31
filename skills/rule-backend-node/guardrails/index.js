/** The rules rule-backend-node owns, in canonical order. */
import { nodeAssetsRun } from "./_assets-run.js";
import { nodeAssetsServed } from "./_assets-served.js";
import { boundedConcurrency } from "./_bounded-concurrency.js";
import { nodeEnvValidatedAtBoot } from "./_env-validated-at-boot.js";
import { gracefulShutdown } from "./_graceful-shutdown.js";
import { noSyncBlocking } from "./_no-sync-blocking.js";
import { nodeOwnerNamed } from "./_owner-named.js";
import { outboundTimeout } from "./_outbound-timeout.js";
import { nodeScaffoldMatchesFrameworkRules } from "./_scaffold-matches-framework-rules.js";

export const GUARDRAILS = [
  nodeScaffoldMatchesFrameworkRules,
  nodeAssetsServed,
  nodeAssetsRun,
  nodeEnvValidatedAtBoot,
  nodeOwnerNamed,
  outboundTimeout,
  boundedConcurrency,
  noSyncBlocking,
  gracefulShutdown,
];
