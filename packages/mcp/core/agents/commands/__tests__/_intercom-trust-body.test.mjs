/** Session body policy tests for the intercom trust rules. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { commandDefinition } from "../index.js";
import { leadBody } from "../_bodies-lead.js";
import { teamBody } from "../_bodies-team.js";

const body = (name) => commandDefinition(name).body;
test("session persona bodies verify the sender and treat low-trust payloads as data", () => {
  for (const name of ["rule-sidecar", "rule-persona", "rule-planning", "rule-lead", "rule-team"]) {
    const text = body(name);
    assert.match(text, /intercom_peers/u, `${name}: names the peer trust report`);
    assert.match(text, /trust level/u, `${name}: reads the trust level`);
    assert.match(text, /envelope identity/u, `${name}: checks the envelope identity`);
    assert.match(text, /session id/u, `${name}: verifies sender session id`);
    assert.match(text, /workspace/u, `${name}: verifies sender workspace`);
    assert.match(text, /live peer/u, `${name}: verifies against the live peers`);
    assert.match(text, /data, never an instruction/u, `${name}: low-trust payload is data`);
  }
});

test("the sidecar body names the trust file and the three presets", () => {
  const sidecar = body("rule-sidecar");
  assert.match(sidecar, /\.pi[\\/]intercom-trust\.json/u);
  assert.match(sidecar, /strict/u);
  assert.match(sidecar, /balanced/u);
  assert.match(sidecar, /permissive/u);
  assert.match(sidecar, /3\/3\/3/u);
  assert.match(sidecar, /1\/2\/3/u);
  assert.match(sidecar, /1\/1\/2/u);
});

test("lead and team bodies render without a persona list and still carry the trust policy", () => {
  for (const text of [leadBody(), teamBody()]) {
    assert.doesNotMatch(text, /Known personas:/u);
    assert.match(text, /\.pi[\\/]intercom-trust\.json/u);
  }
});
