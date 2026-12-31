/** The rules rule-devops-docker owns, in canonical order. */
import { composeHardening } from "./_compose-hardening.js";
import { dockerHealthcheck } from "./_docker-healthcheck.js";
import { dockerNonRoot } from "./_docker-non-root.js";
import { dockerOwnerNamed } from "./_owner-named.js";
import { dockerNoBuildSecrets } from "./_no-build-secrets.js";
import { dockerPinnedBaseImage } from "./_pinned-base-image.js";
import { dockerMultistageRuntime } from "./_multistage-runtime.js";
import { dockerignoreHardening } from "./_dockerignore-hardening.js";

export const GUARDRAILS = [
  dockerHealthcheck,
  dockerNonRoot,
  dockerPinnedBaseImage,
  dockerMultistageRuntime,
  dockerOwnerNamed,
  dockerignoreHardening,
  dockerNoBuildSecrets,
  composeHardening,
];
