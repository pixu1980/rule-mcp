/**
 * @module test/tokensave/probe
 *
 * Contract for the TokenSave probe: filesystem availability across TokenSave
 * v7 and v8 (`tokensave-mcp`) indexes, and enriched live status probing.
 */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { probeFilesystem, probeTokensave, SUPPORTED_MAJORS, TOKENSAVE_DIR, versionSupported } from "../_probe.js";

/** Create a scratch project, run `build` on it, and keep it for the test. */
function scratch(build) {
  const dir = mkdtempSync(join(tmpdir(), "rule-mcp-tokensave-"));

  build(dir);

  return dir;
}

test("versionSupported accepts empty, v7, and v8 (including prereleases) and rejects other majors", () => {
  assert.deepEqual(SUPPORTED_MAJORS, [7, 8]);
  assert.equal(versionSupported(null), true);
  assert.equal(versionSupported(""), true);
  assert.equal(versionSupported("7.19.1"), true);
  assert.equal(versionSupported("8.0.0-rc.6"), true);
  assert.equal(versionSupported("6.9.0"), false);
  assert.equal(versionSupported("9.0.0"), false);
});

test("probeFilesystem reports available for both v7 and v8 indexes", () => {
  for (const version of ["7.12.1", "8.0.0-rc.6"]) {
    const dir = scratch((base) => {
      mkdirSync(join(base, TOKENSAVE_DIR));
      writeFileSync(join(base, TOKENSAVE_DIR, "tokensave.db"), "");
      writeFileSync(join(base, TOKENSAVE_DIR, "config.json"), JSON.stringify({ last_indexed_version: version }));
    });

    try {
      const probe = probeFilesystem(dir);

      assert.equal(probe.available, true);
      assert.equal(probe.version, version);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test("probeFilesystem finds a TokenSave prerelease index in the beta state directory", (t) => {
  const project = scratch(() => {});
  t.after(() => rmSync(project, { recursive: true, force: true }));
  const state = join(project, TOKENSAVE_DIR, "beta");
  const dbPath = join(state, "tokensave.db");

  mkdirSync(state, { recursive: true });
  writeFileSync(dbPath, "");
  writeFileSync(join(state, "config.json"), JSON.stringify({ last_indexed_version: "8.0.0-rc.6" }));

  const probe = probeFilesystem(project);
  assert.equal(probe.available, true);
  assert.equal(probe.dbPath, dbPath);
  assert.equal(probe.version, "8.0.0-rc.6");
});

test("probeFilesystem reports unavailable without a graph or on an unsupported major", () => {
  const empty = scratch(() => {});
  const future = scratch((base) => {
    mkdirSync(join(base, TOKENSAVE_DIR));
    writeFileSync(join(base, TOKENSAVE_DIR, "tokensave.db"), "");
    writeFileSync(join(base, TOKENSAVE_DIR, "config.json"), JSON.stringify({ last_indexed_version: "9.0.0" }));
  });

  try {
    assert.equal(probeFilesystem(empty).available, false);
    assert.equal(probeFilesystem(empty).version, null);

    const refused = probeFilesystem(future);
    assert.equal(refused.available, false, "a major this adapter does not know is refused");
    assert.equal(refused.supported, false);
  } finally {
    rmSync(empty, { recursive: true, force: true });
    rmSync(future, { recursive: true, force: true });
  }
});

test("probeTokensave enriches the probe with status and tolerates missing or failing readers", async () => {
  const dir = scratch((base) => {
    mkdirSync(join(base, TOKENSAVE_DIR));
    writeFileSync(join(base, TOKENSAVE_DIR, "tokensave.db"), "");
  });

  try {
    const live = await probeTokensave(dir, {
      status: async () => ({ version: "8.0.0", active_branch: "develop", parent_branch: "main", last_sync_at: 1000, stale_files: 2, stale_commits: 1 }),
    });

    assert.equal(live.available, true);
    assert.equal(live.version, "8.0.0");
    assert.equal(live.branch, "develop");
    assert.equal(live.parentBranch, "main");
    assert.equal(typeof live.staleSeconds, "number");
    assert.equal(live.staleFiles, 2);
    assert.equal(live.staleCommits, 1);

    const noReader = await probeTokensave(dir);
    assert.equal(noReader.available, true);
    assert.equal(noReader.staleSeconds, null);

    const offline = await probeTokensave(dir, {
      status: async () => {
        throw new Error("offline");
      },
    });
    assert.equal(offline.available, true);
    assert.equal(offline.staleSeconds, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
