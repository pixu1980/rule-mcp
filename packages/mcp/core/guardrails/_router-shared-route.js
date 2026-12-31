/** Shared router checks over child rows and Quick Selection reach. */

import { knownSkills } from "./_router-shared-base.js";

export function unlistedChildren(code, routerSkill, fileList) {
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
}

export function unreachableRows(code) {
  const text = String(code);
  const route = /^## (?:Route the request|Available Skills)\s*$/mu.exec(text);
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
}
