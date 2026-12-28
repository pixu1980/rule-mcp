/** Shared pure detection for the area router guardrails; the AI floor rule stays separate. */

import { isSkillMarkdown, normalize, resolveTarget, skillPath } from "./_router-shared-base.js";
import { deadLinks, staleNames, stalePackages, unknownToolNames } from "./_router-shared-code.js";
import { unlistedChildren, unreachableRows } from "./_router-shared-route.js";

export const ROUTER_HELPERS = Object.freeze({
  isRouterSkill: (fileName, skillName = "rule-ai") => normalize(fileName) === skillPath(skillName),
  isSkillMarkdown,
  resolveTarget,
  deadLinks,
  unknownToolNames,
  unlistedChildren,
  unreachableRows,
  staleNames,
  stalePackages,
});
