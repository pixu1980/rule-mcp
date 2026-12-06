/**
 * @module test/intercom
 *
 * `/rule-sidecar` is only worth its name if the peer can be reached, and no two
 * harnesses reach it the same way. The table is checked against the catalog, so
 * a host added tomorrow is either given a channel or listed as having none.
 */

import { strict as assert } from "node:assert";
import { test } from "node:test";

import { catalogHosts } from "../../cli/installers/hosts/index.js";
import { CHANNELS, OUTBOX, intercomFor, intercomSection } from "../agents/_intercom.js";

test("every catalog host either has an intercom channel or a stated fallback", () => {
  const hosts = catalogHosts();
  const section = intercomSection(hosts);
  const withChannel = hosts.filter((id) => intercomFor(id));
  const silent = hosts.filter((id) => !intercomFor(id));

  assert.ok(hosts.length >= 20, "the catalog is the list this is checked against");
  assert.equal(intercomFor("pi").send, "intercom_send", "pi uses the plugin's tool");
  assert.equal(intercomFor("claude").send, "SendMessage", "Claude uses its own cross-session tool");
  assert.equal(intercomFor("emacs"), null, "a harness with no channel has none");
  assert.equal(intercomFor(), null, "and neither does no harness at all");

  for (const id of withChannel) {
    assert.ok(section.includes(`**${id}**`), `${id} is named in the section the body carries`);
  }

  assert.ok(
    silent.every((id) => section.includes(id)),
    "and every host with no channel is in the fallback list",
  );

  for (const id of Object.keys(CHANNELS)) {
    assert.ok(section.includes(`**${id}**`), `${id} has its own line`);
  }

  assert.ok(section.includes(OUTBOX), "and the fallback file is named");
});

test("the section reads without a catalog too, which is what the body passes", () => {
  const section = intercomSection();

  assert.ok(section.includes("**pi**"), "the channels are always there");
  assert.ok(section.includes(OUTBOX), "and the fallback is always there");
  assert.doesNotMatch(section, /\(\)/u, "an empty list is not printed as one");
});
