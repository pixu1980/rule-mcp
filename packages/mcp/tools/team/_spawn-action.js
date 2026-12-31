/** The team spawn action and its pending child trust entry. */
import { readTeam, spawnPlan } from "../../core/team/index.js";
import { spawnAnswer } from "./_answers.js";
import { inheritOnSpawn } from "./_roster-trust.js";

/** Print a spawn plan and record the child's pending trust grant from the parent. */
export function spawnAction({ repository, arguments_ }) {
  const record = readTeam(repository, arguments_.teamId);
  const member = record?.members.find((entry) => entry.name === arguments_.member);
  const plan = spawnPlan({
    member,
    teamId: arguments_.teamId,
    ...(arguments_.worktree && { worktree: arguments_.worktree }),
    ...(arguments_.permission && { permission: arguments_.permission }),
    ...(arguments_.surface && { surface: arguments_.surface }),
  });

  if (!plan.ok) {
    return { text: plan.reasons.join("; "), isError: true };
  }

  inheritOnSpawn({ repository, teamId: arguments_.teamId, member: member?.name, parentSessionId: arguments_.caller ?? record?.lead?.sessionId });

  return { text: spawnAnswer(plan), isError: false };
}
