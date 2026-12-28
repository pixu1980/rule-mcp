/** Shared pure detection for the area router guardrails; AI floor stays separate. */

const SKILL_PATH = /(?:^|\/)skills\/([^/]+)\/SKILL\.md$/u;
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

function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

function skillPath(skillName) {
  return `skills/${skillName}/SKILL.md`;
}

function resolveTarget(fileName, target) {
  const base = normalize(fileName).split("/").slice(0, -1);
  const parts = [...base];
  for (const segment of String(target).replaceAll("\\", "/").split("/")) {
    if (segment === ".." && parts.length > 0) {
      parts.pop();
    } else if (segment !== "." && segment !== "") {
      parts.push(segment);
    }
  }
  return parts.join("/");
}

function knownSkills(fileList) {
  if (!Array.isArray(fileList)) {
    return null;
  }
  return new Set(fileList.map((file) => SKILL_PATH.exec(normalize(file))?.[1]).filter((name) => typeof name === "string"));
}

export const ROUTER_HELPERS = Object.freeze({
  isRouterSkill: (fileName, skillName = "rule-ai") => normalize(fileName) === skillPath(skillName),
  isSkillMarkdown: (fileName) => SKILL_PATH.test(normalize(fileName)),
  resolveTarget,
  deadLinks: (code, fileName, fileList) => {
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
  },
  unknownToolNames: (code, fileList) => {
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
  },
  unlistedChildren: (code, routerSkill, fileList) => {
    const skills = knownSkills(fileList);
    if (!skills) {
      return [];
    }
    const text = String(code);
    const prefix = `${routerSkill}-`;
    const missing = [];
    for (const skill of skills) {
      if (!skill.startsWith(prefix)) {
        continue;
      }
      if (!new RegExp(String.raw`\.\./${skill}/SKILL\.md\b`, "u").test(text)) {
        missing.push(skill);
      }
    }
    return missing.sort().map((skill) => `child skill ${skill} has no table row in the router`);
  },
  unreachableRows: (code) => {
    const text = String(code);
    const route = /^## Route the request\s*$/mu.exec(text);
    const quick = /^## Quick Selection(?: Guide)?\s*$/mu.exec(text);
    if (!route || !quick) {
      return [];
    }
    const routeBody = text.slice(route.index, quick.index);
    const quickBody = text.slice(quick.index);
    const rows = [];
    for (const line of routeBody.split("\n")) {
      if (!line.trimStart().startsWith("|")) {
        continue;
      }
      const link = /\]\(\.\.\/(rule-[a-z0-9-]+)\/SKILL\.md\)/u.exec(line);
      if (link) {
        rows.push(link[1]);
      }
    }
    return [...new Set(rows)].filter((skill) => !quickBody.includes(skill)).map((skill) => `table row ${skill} cannot be reached from Quick Selection`);
  },
  staleNames: (code, fileList) => {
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
  },
  stalePackages: (code) => {
    const match = STALE_PACKAGE.exec(String(code));
    if (!match) {
      return [];
    }
    return [`dependency ${match[0]} is not shipped by the catalog`];
  },
  floorUnlinked: (code, fileName) => {
    const normalized = normalize(fileName);
    const child = /(?:^|\/)skills\/rule-ai-(?!agent-architecture\/)([a-z0-9-]+)\/SKILL\.md$/u.exec(normalized);
    if (!child) {
      return null;
    }
    if (/\brule-ai-agent-architecture\b/u.test(String(code))) {
      return [];
    }
    return [`AI child ${child[1]} does not link rule-ai-agent-architecture as the floor owner`];
  },
});
