/** The router-plan routing corpora beyond the base routing-corpus file. */

export const EXTRA_ROUTING_CORPUS = [
  ...(await import("./method-routing-corpus.mjs")).METHOD_ROUTING_CORPUS,
  ...(await import("./platform-mobile-routing-corpus.mjs")).PLATFORM_MOBILE_ROUTING_CORPUS,
  ...(await import("./ai-routing-corpus.mjs")).AI_ROUTING_CORPUS,
  ...(await import("./backend-routing-corpus.mjs")).BACKEND_ROUTING_CORPUS,
  ...(await import("./data-routing-corpus.mjs")).DATA_ROUTING_CORPUS,
  ...(await import("./devops-routing-corpus.mjs")).DEVOPS_ROUTING_CORPUS,
  ...(await import("./frontend-routing-corpus.mjs")).FRONTEND_ROUTING_CORPUS,
  ...(await import("./meta-routing-corpus.mjs")).META_ROUTING_CORPUS,
  // Target-only skills stay out of the base-universe scoring; tested separately.
  ...(await import("./platform-routing-corpus.mjs")).PLATFORM_ROUTING_CORPUS.filter((entry) => !entry.targetOnly),
];
