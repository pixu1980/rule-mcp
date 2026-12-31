/** Render the area route table and Quick Selection from one directory listing. */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { table, toolOf } from "./_format.mjs";
import { ROOT, getSkillMetadata } from "./_registries.mjs";
import { ROUTE_TABLE_ORDER, ROUTE_TABLE_QUICK, ROUTE_TABLE_TARGETS } from "./_route-tables.data.mjs";

function headingPurpose(name) {
  const content = readFileSync(join(ROOT, "skills", name, "SKILL.md"), "utf8");
  const heading = /^#\s+(.+)$/mu.exec(content)?.[1]?.trim() ?? name;
  const prefix = `${name} - `;
  return heading.startsWith(prefix) ? heading.slice(prefix.length) : heading;
}

function areaSkills(data, area) {
  const target = ROUTE_TABLE_TARGETS.find((entry) => entry.key === area);
  const prefix = target?.prefix ?? `${area}-`;
  return data.catalog.filter((name) => name.startsWith(prefix)).sort((a, b) => a.localeCompare(b));
}

/** Route table rows: link, tool, frameworks and purpose from the skill heading. */
export function routeTableRows(data, area) {
  return areaSkills(data, area).map((name) => {
    const meta = getSkillMetadata(name) ?? {};
    const frameworks = (meta.frameworks ?? []).join(", ") || "-";
    return [`[${name}](../${name}/SKILL.md)`, `\`${toolOf(name)}\``, frameworks, headingPurpose(name)];
  });
}

export function routeTableBlock(data, area) {
  return ["<!-- census:begin:route-table -->", ...table(["Skill", "Tool", "Frameworks", "Purpose"], routeTableRows(data, area)), "<!-- census:end:route-table -->"].join("\n");
}

/** The listing in explicit order, with any new skill appended alphabetically. */
export function orderedSkills(data, area) {
  const names = areaSkills(data, area);
  const order = (ROUTE_TABLE_ORDER[area] ?? []).filter((name) => names.includes(name));
  return [...new Set([...order, ...names.filter((name) => !order.includes(name))])];
}

export function quickSelectionBlock(data, area) {
  const labels = ROUTE_TABLE_QUICK[area] ?? {};
  const lines = orderedSkills(data, area).map((name) => `${labels[name] ?? headingPurpose(name)} -> ${name}`);
  return ["<!-- census:begin:quick-selection -->", "", "```text", ...lines, "```", "", "<!-- census:end:quick-selection -->"].join("\n");
}

function replaceBlock(content, kind, block) {
  const pattern = new RegExp(String.raw`<!-- census:begin:${kind} -->[\s\S]*?<!-- census:end:${kind} -->`, "u");
  if (!pattern.test(content)) throw new Error(`missing census:${kind} markers`);
  return content.replace(pattern, block);
}

/** Owner -> rule ids from the guardrail loader families for one area prefix. */
export function ownerMapRows(data, prefix = "rule-styleguide-") {
  return (data.families ?? [])
    .filter(([owner, rules]) => owner.startsWith(prefix) && rules.length > 0)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([owner, rules]) => [
      `\`${owner}\``,
      rules
        .map((rule) => `\`${rule.id}\``)
        .sort((a, b) => a.localeCompare(b))
        .join(", "),
    ]);
}

export function ownerMapBlock(data, prefix = "rule-styleguide-") {
  return ["<!-- census:begin:owner-map -->", ...table(["Owner", "Rules"], ownerMapRows(data, prefix)), "<!-- census:end:owner-map -->"].join("\n");
}

/** Replace the generated blocks the target carries, leaving every other byte to the editor. */
export function applyRouteBlocks(content, data, area) {
  const target = ROUTE_TABLE_TARGETS.find((entry) => entry.key === area);
  let next = content;
  if (!target || target.blocks?.includes("route-table")) next = replaceBlock(next, "route-table", routeTableBlock(data, area));
  if (target?.quickSelection) next = replaceBlock(next, "quick-selection", quickSelectionBlock(data, area));
  if (target?.blocks?.includes("owner-map")) next = replaceBlock(next, "owner-map", ownerMapBlock(data, target.prefix));
  return next;
}
