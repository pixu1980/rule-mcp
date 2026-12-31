/** Guardrail `test-coverage-thresholds`: backlog thresholds must be positive numbers. */
// Overlap on record (owner decision): restates testing-coverage-thresholds with a stricter four-metric positive check.
import { isVitestConfig } from "./_testing-source.js";

const THRESHOLD_ENTRY = /\b(statements|branches|functions|lines)\s*:\s*(-?\d+(?:\.\d+)?)/gu;

export const testCoverageThresholds = {
  id: "test-coverage-thresholds",
  label: "All four coverage thresholds are positive",
  description: "Coverage thresholds must be present and positive for statements, branches, functions and lines; zero or missing thresholds pass a failing suite.",
  check: (code, context) => {
    if (!isVitestConfig(context?.fileName)) {
      return { pass: true, note: "Not a vitest config, skipping" };
    }
    const entries = new Map([...String(code).matchAll(THRESHOLD_ENTRY)].map((match) => [match[1], Number(match[2])]));
    const missing = ["statements", "branches", "functions", "lines"].filter((name) => !(entries.get(name) > 0));
    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((name) => `coverage threshold missing or not positive: ${name}`),
      suggestion: "Set positive thresholds for statements, branches, functions and lines (for example 60/50/60/60).",
    };
  },
};
