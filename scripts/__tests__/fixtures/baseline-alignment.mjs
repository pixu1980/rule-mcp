/** Public Baseline definitions pinned so a silent drift in the skill fails the suite. */
export const BASELINE_ALIGNMENT = {
  states: ["widely available", "newly available", "limited availability"],
  windowYears: 2.5,
  browsers: ["Chrome", "Edge", "Firefox", "Safari"],
  source: "https://developer.mozilla.org/en-US/docs/Glossary/Baseline/Compatibility",
};
