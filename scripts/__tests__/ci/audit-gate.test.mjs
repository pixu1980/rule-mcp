import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

/**
 * The audit must gate, not just run (OSS-28).
 *
 * scripts/ci/audit-gate/index.mjs already exists: a parseable report
 * with advisories fails, an unrunnable audit warns loudly instead of
 * failing the build on a registry outage. But no workflow calls it -
 * CI runs the bare `pnpm audit --prod`, so a known advisory never
 * blocks anything. Both the CI audit job and the release job must
 * invoke the gate.
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const read = (file) => readFileSync(join(root, file), "utf8");

test("CI audits through the gate, not the bare command", () => {
  const ci = read(".github/workflows/ci.yml");

  assert.ok(ci.includes("pnpm audit:gate"), "the CI audit job must invoke pnpm audit:gate");
  assert.ok(!/^(\s*)-\s*run:\s*pnpm audit --prod\s*$/mu.test(ci), "the bare audit must not run as its own step anymore");
});

test("the release job audits through the gate", () => {
  const release = read(".github/workflows/release.yml");

  assert.ok(release.includes("pnpm audit:gate"), "the release job must invoke pnpm audit:gate");
});

const advisory = (id, module, version, severity = "moderate") => ({
  id,
  module_name: module,
  vulnerable_versions: ">0 <999",
  patched_versions: ">=999.0.0",
  severity,
  title: `${module} advisory`,
  findings: [{ version }],
});

test("the gate allowlist accepts the reviewed advisory set and fails an unlisted one", async () => {
  const { decideAudit } = await import("../../../scripts/ci/audit-gate/_decide.js");
  const { AUDIT_ALLOWLIST } = await import("../../../scripts/ci/audit-gate/_allowlist.data.mjs");
  const fixtureAllowlist = [
    { module: "minimatch", version: "11.0.10", fixedIn: ">=11.0.31", rationale: "fixture dev-only minimatch entry", reviewed: "2026-12-31", reviewBy: "2027-01-31" },
    { module: "glob", version: "14.0.7", fixedIn: ">=15.0.14", rationale: "fixture dev-only glob entry", reviewed: "2026-12-31", reviewBy: "2027-01-31" },
    {
      module: "@isaacs/nonrecursive-glob-match",
      version: "1.1.9",
      fixedIn: ">=1.1.11",
      rationale: "fixture dev-only isaacs entry",
      reviewed: "2026-12-31",
      reviewBy: "2027-01-31",
    },
  ];
  const listed = {
    advisories: {
      1: advisory(1, "minimatch", "11.0.10"),
      2: advisory(2, "glob", "14.0.7", "low"),
      3: advisory(3, "@isaacs/nonrecursive-glob-match", "1.1.9"),
    },
  };
  const accepted = decideAudit(listed, fixtureAllowlist);
  assert.equal(accepted.status, "accepted");
  assert.equal(accepted.accepted.length, 3);
  assert.equal(accepted.unlisted.length, 0);

  const mixed = decideAudit({ advisories: { ...listed.advisories, 4: advisory(4, "left-pad", "1.0.0") } }, fixtureAllowlist);
  assert.equal(mixed.status, "fail");
  assert.equal(mixed.unlisted.length, 1);
  assert.equal(mixed.unlisted[0].module_name, "left-pad");
  assert.equal(mixed.accepted.length, 3);

  assert.ok(Array.isArray(AUDIT_ALLOWLIST), "the production allowlist is a list");
  for (const entry of AUDIT_ALLOWLIST) {
    assert.ok(entry.module, "a module is named");
    assert.ok(entry.rationale.length > 20, `${entry.module}: rationale is stated`);
    assert.match(entry.reviewed, /^\d{4}-\d{2}-\d{2}$/u, `${entry.module}: reviewed date`);
    assert.match(entry.reviewBy, /^\d{4}-\d{2}-\d{2}$/u, `${entry.module}: review date`);
  }
});
