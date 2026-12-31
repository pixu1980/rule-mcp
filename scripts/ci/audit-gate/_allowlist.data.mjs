/**
 * Reviewed dependency-audit allowlist.
 *
 * Empty after the 2026-12-31 remediation: the pnpm-workspace overrides pin
 * minimatch 11.0.31 and glob 15.0.20, resolving all advisories in the lockfile.
 * A future entry must name the module, version (or vulnerable range), fix path,
 * rationale, reviewed date and review date; the gate fails on any unlisted
 * advisory.
 */

export const AUDIT_ALLOWLIST = [];
