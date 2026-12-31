/** @module cli/skills-install/list - the non-interactive skill list command */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { getSkillsDirs as getSkillsDirectories } from "../paths/index.js";
import { formatSkillsList } from "../index.js";
import { getAvailableSkills } from "./_catalog.js";

/**
 * Non-interactive skill list command.
 */
export function skillsListCommand(options = {}) {
  const skills = getAvailableSkills();
  const { homeSkills } = getSkillsDirectories();
  const installed = existsSync(homeSkills) ? readdirSync(homeSkills) : [];
  const rows = skills.map((s) => ({
    name: s.name,
    description: s.description,
    tags: s.tags,
    installed: installed.includes(s.name),
    source: s.source,
    installPath: join(homeSkills, s.name),
  }));

  if (options.json) {
    process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
  } else {
    process.stdout.write(formatSkillsList(rows));
  }
}
