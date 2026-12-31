/**
 * The dependency audit as a gate that blocks on findings, not on weather.
 *
 * A parseable report with advisories fails unless every advisory matches a
 * reviewed allowlist entry (module + version or vulnerable range); accepted
 * entries print as accepted-by-decision. An unrunnable audit warns and passes
 * loudly, so a registry outage never looks like a clean result. Every
 * dependency counts, production and development.
 */

import { spawnSync } from "node:child_process";

import { AUDIT_ALLOWLIST } from "./_allowlist.data.mjs";
import { decideAudit } from "./_decide.js";

const result = spawnSync("pnpm", ["audit", "--json"], { encoding: "utf8" });
const output = `${result.stdout ?? ""}`.trim();
let report;

try {
  report = JSON.parse(output);
} catch {
  report = undefined;
}

const decision = decideAudit(report, AUDIT_ALLOWLIST);

if (decision.status === "unavailable") {
  const reason = `${result.stderr ?? ""}`.trim().split("\n").slice(0, 3).join(" ") || "no parseable report";
  process.stderr.write(
    `[audit-gate] WARNING: the dependency audit could not run (${reason}).\n[audit-gate] This is NOT a clean result. Re-run \`pnpm audit --prod\` before trusting the build.\n`,
  );
  process.exit(0);
}

for (const { advisory, entry } of decision.accepted) {
  process.stdout.write(
    `[audit-gate] accepted by decision: ${advisory.severity ?? "unknown"}: ${advisory.module_name} ${entry.version} - ${advisory.title} (fix ${entry.fixedIn}; reviewed ${entry.reviewed}; review by ${entry.reviewBy}) - ${entry.rationale}\n`,
  );
}

if (decision.status === "clean") {
  process.stdout.write("[audit-gate] No known vulnerabilities in any dependency, production or development.\n");
  process.exit(0);
}

if (decision.status === "accepted") {
  process.stdout.write(`[audit-gate] ${decision.accepted.length} vulnerability(ies) accepted by decision; no unlisted advisories.\n`);
  process.exit(0);
}

for (const advisory of decision.unlisted) {
  process.stderr.write(`[audit-gate] unlisted ${advisory.severity ?? "unknown"}: ${advisory.module_name} - ${advisory.title}\n`);
}

process.stderr.write(`[audit-gate] ${decision.unlisted.length} unlisted vulnerability(ies) across the lockfile; the allowlist does not cover them.\n`);
process.exit(1);
