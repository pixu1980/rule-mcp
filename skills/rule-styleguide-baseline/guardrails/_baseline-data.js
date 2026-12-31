/** Curated feature and phrase lists for the Baseline guardrails. */

/** Baseline public state names, in the order the skill defines them. */
export const BASELINE_STATES = ["widely available", "newly available", "limited availability"];

/** The four Baseline browsers the MDN glossary names. */
export const BASELINE_BROWSERS = ["Chrome", "Edge", "Firefox", "Safari"];

/** Curated platform features that must name a state when recommended. */
export const BASELINE_FEATURES = [
  { name: "anchor positioning", pattern: /\banchor[-\s]?positioning\b/iu },
  { name: "container queries", pattern: /\bcontainer\s+quer(?:y|ies)\b/iu },
  { name: "customizable select", pattern: /\bcustomizable\s+`?<?select>?`?(?=\s|[.,;:]|$)/iu },
  { name: "OffscreenCanvas", pattern: /\boffscreen\s*canvas\b/iu },
];

/** Blanket support claims that name no state and no browser set. */
export const BASELINE_BLANKET_PHRASES = [
  /\b(?:works?|available|supported|runs?|safe\s+to\s+use|compatible)\b[^.]{0,80}\b(?:everywhere|all\s+browsers|every\s+browser|today's\s+browsers|modern\s+browsers|any\s+browser)\b/iu,
  /\b(?:all|every|most|today's|modern)\s+(?:modern\s+)?browsers?\s+(?:support|supports|can\s+use|have)\b/iu,
  /\b(?:universally|broadly)\s+supported\b/iu,
];
