/** The vendored WAI-ARIA 1.2 snapshot: roles, attributes, required states. */
import { strict as assert } from "node:assert";
import test from "node:test";

const { ARIA_ABSTRACT_ROLES, ARIA_ATTRIBUTES, ARIA_CONDITIONAL_REQUIRED, ARIA_GENERATED, ARIA_REQUIRED, ARIA_ROLES, ARIA_SOURCE, ARIA_VERSION } =
  await import("@mcp/core/wcag-data/index.js");

test("the snapshot is pinned to WAI-ARIA 1.2 and names its source", () => {
  assert.equal(ARIA_VERSION, "1.2");
  assert.match(ARIA_SOURCE, /^https:\/\/www\.w3\.org\/TR\/wai-aria-1\.2\/$/u);
  assert.match(ARIA_GENERATED, /^\d{4}-\d{2}-\d{2}$/u);
});

test("concrete roles exclude the abstract ontology roles", () => {
  assert.equal(ARIA_ROLES.length, 82);
  assert.equal(ARIA_ABSTRACT_ROLES.length, 12);
  for (const role of ["button", "checkbox", "combobox", "slider", "treegrid", "tree", "nondeterministic"]) {
    if (role === "nondeterministic") {
      assert.ok(!ARIA_ROLES.includes(role));
      continue;
    }
    assert.ok(ARIA_ROLES.includes(role), `missing concrete role ${role}`);
  }
  for (const abstract of ARIA_ABSTRACT_ROLES) {
    assert.ok(!ARIA_ROLES.includes(abstract), `${abstract} is abstract`);
  }
  assert.equal(new Set(ARIA_ROLES).size, ARIA_ROLES.length);
});

test("attribute and required-state tables stay inside the snapshot", () => {
  assert.equal(ARIA_ATTRIBUTES.length, 48);
  assert.ok(ARIA_ATTRIBUTES.every((name) => name.startsWith("aria-")));
  assert.deepEqual(ARIA_REQUIRED.checkbox, ["aria-checked"]);
  assert.deepEqual(ARIA_REQUIRED.combobox, ["aria-controls", "aria-expanded"]);
  assert.deepEqual(ARIA_REQUIRED.slider, ["aria-valuenow"]);
  assert.deepEqual(ARIA_REQUIRED.separator, ["aria-valuenow"]);
  assert.deepEqual(ARIA_CONDITIONAL_REQUIRED, ["separator"]);
  for (const [role, names] of Object.entries(ARIA_REQUIRED)) {
    assert.ok(ARIA_ROLES.includes(role), `${role} must be concrete`);
    for (const name of names) {
      assert.ok(ARIA_ATTRIBUTES.includes(name), `${name} must be an attribute in the snapshot`);
    }
  }
});
