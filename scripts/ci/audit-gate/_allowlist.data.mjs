/**
 * Reviewed dependency-audit allowlist.
 *
 * Each entry accepts one module version while the runtime/development fix is
 * waiting on upstream compatibility work. A later gate run fails again on that
 * module unless its entry still matches, and an unlisted advisory always fails.
 */

export const AUDIT_ALLOWLIST = [
  {
    module: "minimatch",
    version: "11.0.10",
    fixedIn: ">=11.0.31",
    rationale:
      "Development-only transitive through eslint 10.16.0 and c8 test-exclude; no runtime tool imports it. The patched 11.0.31 line is not yet selected by the pinned eslint tree.",
    reviewed: "2026-12-31",
    reviewBy: "2027-01-31",
  },
  {
    module: "glob",
    version: "14.0.7",
    fixedIn: ">=15.0.14",
    rationale:
      "Development-only transitive through c8/test-exclude; no runtime tool imports it. The full fix requires glob 15.0.14, a major jump that needs a separate c8/test-exclude compatibility pass.",
    reviewed: "2026-12-31",
    reviewBy: "2027-01-31",
  },
  {
    module: "@isaacs/nonrecursive-glob-match",
    version: "1.1.9",
    vulnerableRange: ">=1.0.1 <=1.1.10",
    fixedIn: ">=1.1.11",
    rationale: "Development-only transitive under minimatch 11.0.10; the advisory range covers versions up to 1.1.10. It moves with the minimatch update tracked above.",
    reviewed: "2026-12-31",
    reviewBy: "2027-01-31",
  },
];
