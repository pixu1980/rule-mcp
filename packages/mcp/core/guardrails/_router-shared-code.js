/** Shared router checks over code, names and packages. */

import { knownSkills, normalize, resolveTarget } from "./_router-shared-base.js";

const LINK = /\[[^\]]*\]\(([^)]+)\)/gu;
const RULE_TOOL = /`(rule_tool_[a-z0-9_]+)`/gu;
const REFERENCE = /\brule-[a-z0-9][a-z0-9-]*\b/gu;
const STALE_PACKAGE = /@rule-mcp\/[a-z0-9-]+/u;
const BASE_TOOLS = new Set([
  "rule_tool_a11y_report",
  "rule_tool_apply",
  "rule_tool_audit",
  "rule_tool_check",
  "rule_tool_compress",
  "rule_tool_detect",
  "rule_tool_devserver",
  "rule_tool_fix",
  "rule_tool_gateway",
  "rule_tool_git",
  "rule_tool_handoff",
  "rule_tool_handon",
  "rule_tool_impersonation",
  "rule_tool_init",
  "rule_tool_interview",
  "rule_tool_keep",
  "rule_tool_meta",
  "rule_tool_next",
  "rule_tool_plan",
  "rule_tool_process_adr",
  "rule_tool_read",
  "rule_tool_review",
  "rule_tool_search",
  "rule_tool_state",
  "rule_tool_stats",
  "rule_tool_structural",
  "rule_tool_sync",
  "rule_tool_team",
  "rule_tool_update",
  "rule_tool_usage",
  "rule_tool_write_plan",
]);

export function deadLinks(code, fileName, fileList) {
  if (!Array.isArray(fileList)) {
    return [];
  }
  const files = new Set(fileList.map(normalize));
  const missing = [];
  for (const match of String(code).matchAll(LINK)) {
    const target = match[1];
    if (!target.startsWith("../") || !target.endsWith("/SKILL.md")) {
      continue;
    }
    if (!files.has(resolveTarget(fileName, target))) {
      missing.push(target);
    }
  }
  return [...new Set(missing)].map((target) => `dead link: relative target ${target} resolves to no SKILL.md`);
}

export function unknownToolNames(code, fileList) {
  const known = new Set(BASE_TOOLS);
  for (const skill of knownSkills(fileList) ?? []) {
    known.add(`rule_tool_${skill.replace(/^rule-/, "").replaceAll("-", "_")}`);
  }
  const unknown = [];
  for (const match of String(code).matchAll(RULE_TOOL)) {
    if (!known.has(match[1])) {
      unknown.push(match[1]);
    }
  }
  return [...new Set(unknown)].map((name) => `tool name ${name} is unknown to the registry`);
}

export function staleNames(code, fileList) {
  const skills = knownSkills(fileList);
  if (!skills) {
    return [];
  }
  const stale = [];
  for (const match of String(code).matchAll(REFERENCE)) {
    const name = match[0];
    if (name === "rule-mcp" || skills.has(name)) {
      continue;
    }
    stale.push(name);
  }
  return [...new Set(stale)].map((name) => `stale skill name ${name} no longer exists`);
}

export function stalePackages(code) {
  const match = STALE_PACKAGE.exec(String(code));
  if (!match) {
    return [];
  }
  return [`dependency ${match[0]} is not shipped by the catalog`];
}
