/** Branch coverage for roster trust refusals and spawn inheritance guards. */
import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { grantTrust, loadTrustStore, saveTrustStore } from "../../../core/agents/_intercom-trust.js";
import { inheritOnSpawn, rosterTrustRefusal } from "../_roster-trust.js";
import { joinAnswer } from "../_join.js";

const home = mkdtempSync(join(tmpdir(), "rule-mcp-trust-branches-"));
after(() => rmSync(home, { recursive: true, force: true }));

test("roster trust refusal skips non-roster and preview calls and denies missing grants", () => {
  const repository = join(home, "repo");
  assert.equal(rosterTrustRefusal({ repository, action: "submit", arguments_: {} }), null);
  assert.equal(rosterTrustRefusal({ repository, action: "setup", arguments_: { confirm: false } }), null);
  assert.match(rosterTrustRefusal({ repository, action: "setup", arguments_: { confirm: true, lead: { sessionId: "lead" } } }), /requires level 3/u);
  assert.match(rosterTrustRefusal({ repository, action: "join", arguments_: { teamId: "t", sessionId: "lead" } }), /requires level 3/u);
  assert.match(rosterTrustRefusal({ repository, action: "create", arguments_: { caller: "lead" } }), /requires level 3/u);
});

test("spawn inheritance covers no-ops, no grants and saved pending grants", () => {
  const repository = join(home, "spawn");
  assert.equal(inheritOnSpawn({ repository, teamId: "t", member: undefined, parentSessionId: "p" }), undefined);
  assert.equal(inheritOnSpawn({ repository, teamId: "t", member: "worker", parentSessionId: undefined }), undefined);
  assert.doesNotThrow(() => inheritOnSpawn({ repository, teamId: "t", member: "worker", parentSessionId: "missing" }));
  let store = loadTrustStore(repository);
  store = grantTrust(store, { name: "Parent", sessionId: "parent", workspace: repository, level: 2, days: 1, now: Date.now() });
  saveTrustStore(repository, store);
  inheritOnSpawn({ repository, teamId: "t", member: "worker", parentSessionId: "parent" });
  const saved = loadTrustStore(repository);
  assert.ok(Object.values(saved.grants).some((entry) => entry.sessionId === "pending:t:worker" && entry.level === 2));
});

test("join answer covers missing session, missing team and member refusal branches", () => {
  assert.match(joinAnswer({}).text, /Native session identity/u);
  assert.match(joinAnswer({ sessionId: "s", teamId: "missing", repository: join(home, "none") }).text, /no team/u);
  assert.match(joinAnswer({ sessionId: "s", teamId: "missing", member: "worker", repository: join(home, "none") }).text, /no team|no member/u);
});
