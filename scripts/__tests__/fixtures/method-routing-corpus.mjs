/**
 * Routing prompts for the method router and its four framework leaves.
 * Split out of `routing-corpus.mjs`, which is at its size ceiling.
 */

/** @type {Array<{ prompt: string, expect: string, area: string }>} */
export const METHOD_ROUTING_CORPUS = [
  { prompt: "which development methodology framework should this repo use", expect: "rule-method", area: "method" },
  { prompt: "follow the BMAD Method phases with the analyst and architect agents", expect: "method-bmad", area: "method" },
  { prompt: "use GitHub Spec Kit constitution specify plan tasks implement converge", expect: "method-spec-kit", area: "method" },
  { prompt: "OpenSpec delta specs for a brownfield change", expect: "method-openspec", area: "method" },
  { prompt: "run a GSD Core phase loop or a Ralph loop unattended", expect: "method-gsd", area: "method" },
];
