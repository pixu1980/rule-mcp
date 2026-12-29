/** The route table and Quick Selection come from one listing and are idempotent. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { gather } from "../_gather.mjs";
import { applyRouteBlocks, orderedSkills, ownerMapBlock, ownerMapRows, quickSelectionBlock, routeTableBlock } from "../_route-tables.mjs";

const data = await gather();
const children = data.catalog.filter((name) => name.startsWith("rule-process-")).sort();

test("the generated route table lists every child with tool, frameworks and heading purpose", () => {
  const block = routeTableBlock(data, "rule-process");
  for (const child of children) assert.ok(block.includes(`../${child}/SKILL.md`), `${child} is linked`);
  assert.match(block, /rule_tool_process_tdd/);
  assert.match(block, /Test-first development/);
  assert.match(block, /README structure for open source and internal repos/);
});

test("the generated Quick Selection covers every child in the explicit order", () => {
  const block = quickSelectionBlock(data, "rule-process");
  const ordered = orderedSkills(data, "rule-process");
  assert.deepEqual([...ordered].sort(), children);
  for (const child of children) assert.ok(block.includes(child), `${child} is reachable`);
  assert.match(block, /Need to write a failing test first\? -> rule-process-tdd/);
  assert.ok(ordered.indexOf("rule-process-tdd") < ordered.indexOf("rule-process-adr"));
});

test("replacing the blocks is idempotent and keeps editorial prose", () => {
  const template = [
    "Editorial before.",
    "",
    "<!-- census:begin:route-table -->",
    "old table",
    "<!-- census:end:route-table -->",
    "",
    "<!-- census:begin:quick-selection -->",
    "old selection",
    "<!-- census:end:quick-selection -->",
    "",
    "Editorial after.",
    "",
  ].join("\n");
  const once = applyRouteBlocks(template, data, "rule-process");
  const twice = applyRouteBlocks(once, data, "rule-process");
  assert.equal(twice, once);
  assert.match(once, /Editorial before/);
  assert.match(once, /Editorial after/);
});

test("the dispatcher table lists every catalog skill with tool, frameworks and heading purpose", () => {
  const block = routeTableBlock(data, "rule");
  for (const skill of data.catalog) assert.ok(block.includes(`../${skill}/SKILL.md`), `${skill} is linked`);
  assert.match(block, /rule_tool_toolchain/);
});

test("the dispatcher block replaces only the route table and is idempotent", () => {
  const template = "Editorial.\n\n<!-- census:begin:route-table -->\nold\n<!-- census:end:route-table -->\n";
  const once = applyRouteBlocks(template, data, "rule");
  const twice = applyRouteBlocks(once, data, "rule");
  assert.equal(twice, once);
  assert.match(once, /Editorial\./);
});

test("the styleguide owner map is generated from the guardrail loader", () => {
  const rows = ownerMapRows(data, "rule-styleguide-");
  const block = ownerMapBlock(data, "rule-styleguide-");
  assert.ok(
    rows.some(([owner, rules]) => owner === "`rule-styleguide-css`" && rules.includes("`no-css-classes`")),
    "CSS owner carries its rules",
  );
  assert.ok(
    rows.some(([owner]) => owner === "`rule-styleguide-comments`"),
    "comments owner is listed",
  );
  assert.match(block, /<!-- census:begin:owner-map -->/);
  const template = "Editorial.\n\n<!-- census:begin:owner-map -->\nold\n<!-- census:end:owner-map -->\n";
  const once = applyRouteBlocks(template, data, "rule-styleguide");
  assert.equal(applyRouteBlocks(once, data, "rule-styleguide"), once);
  assert.match(once, /no-css-classes/);
});

test("the toolchain route table lists every child from the directory listing", () => {
  const children = data.catalog.filter((name) => name.startsWith("rule-toolchain-")).sort();
  const block = routeTableBlock(data, "rule-toolchain");
  assert.equal(children.length, 10, "toolchain has ten children");
  for (const child of children) assert.ok(block.includes(`../${child}/SKILL.md`), `${child} is linked`);
  assert.match(block, /rule_tool_toolchain_vite/);
  const template = "Editorial.\n\n<!-- census:begin:route-table -->\nold\n<!-- census:end:route-table -->\n";
  const once = applyRouteBlocks(template, data, "rule-toolchain");
  assert.equal(applyRouteBlocks(once, data, "rule-toolchain"), once);
});

test("the ui route table lists its child from the directory listing", () => {
  const children = data.catalog.filter((name) => name.startsWith("rule-ui-")).sort();
  assert.deepEqual(children, ["rule-ui-design-system"], "ui has one child");
  const block = routeTableBlock(data, "rule-ui");
  assert.ok(block.includes("../rule-ui-design-system/SKILL.md"));
  assert.match(block, /rule_tool_ui_design_system/);
  const template = "Editorial.\n\n<!-- census:begin:route-table -->\nold\n<!-- census:end:route-table -->\n";
  const once = applyRouteBlocks(template, data, "rule-ui");
  assert.equal(applyRouteBlocks(once, data, "rule-ui"), once);
});
