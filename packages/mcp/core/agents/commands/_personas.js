/** @module core/agents/commands/personas - persona command target and body */

import { STE100_WRITING_LINE } from "../../directive/_ste100.js";
import { DEVELOPMENT_PLAN_SHAPE_GUIDE } from "../../plans/_shape.js";
import { PLAN_INTENT_KEYWORDS_LIST, REVIEW_INTENT_KEYWORDS_LIST, activeRoles, parsePersonaCommand } from "../../review/roles/index.js";

/**
 * A persona command's target: which role it runs. The operation is no longer
 * part of the name; the request decides it (ADR 112).
 *
 * @param {string} name
 * @returns {{ role: string, roleName: string }|null} null for non-persona commands
 */
export function personaTarget(name) {
  const parsed = parsePersonaCommand(name);

  if (!parsed) {
    return null;
  }

  const role = activeRoles().find((entry) => entry.id === parsed.roleId);

  if (role) {
    return { role: role.id, roleName: role.role };
  }

  return null;
}

/**
 * Body for `/rule-planning`: one persona operation, spelled out.
 *
 * Positional: the operation, the persona, then the prompt. No inference, so a
 * run says which of the three operations it is before it starts.
 *
 * @param {Array<{ id: string, role: string }>} roles
 * @returns {string}
 */
export function personaPlanningBody(roles = []) {
  return [
    "Run one persona operation: audit, review or plan: $ARGUMENTS",
    "",
    "Read three positional arguments from `$ARGUMENTS`. When one is missing, ask for it instead of guessing.",
    "1. `operation`: exactly `audit`, `review` or `plan`. Anything else is a refused run, never an inference.",
    `2. \`persona\`: a role id. Known personas: ${roles.map((entry) => entry.id).join(", ")}.`,
    "3. `prompt`: everything after the second space, passed through unchanged as `topic`. That text is this run's",
    "   binding scope; with none, the scope is the whole project and you say so.",
    "",
    "Depth intent: the operation is given, never inferred. A missing or unknown operation is a refused run.",
    "- `audit` runs `operation=audit`: the audit only.",
    "- `review` runs `operation=review`: audit, then review.",
    "- `plan` runs `operation=plan`: audit, then review, then plan.",
    "",
    "The persona of this run does not change the session persona: that is `/rule-persona`.",
    "",
    "1. Call `rule_tool_plan` with `role=<the persona id>`, the `operation` you just decided and `topic`.",
    "2. Load the evidence skills the contract names and treat them as source of truth; never invent",
    "   APIs, files, dependencies, commands, or requirements not in the evidence.",
    "3. Perform the operation the contract describes and gather what it needs - measure rather",
    "   than assume, and quote commands and their output for every number.",
    "4. Call `rule_tool_impersonation` with the same `role`, the findings and, when a request was given,",
    "   the same text as `scope` - it writes/refreshes the trio bookkeeping (headers, tables, statuses)",
    "   and leaves findings outside the scope untouched. Fill in the evidence, the finding wording and the steps.",
    "5. If a decision belongs to the user, stop and ask instead of guessing.",
    `6. ${STE100_WRITING_LINE}`,
    `7. ${DEVELOPMENT_PLAN_SHAPE_GUIDE}`,
    "8. Responses are compressed automatically by the server: keep it factual and free of filler.",
    "9. Finish by proposing a conventional commit with a mandatory scope for the documents this run",
    "   wrote, e.g. `docs(<persona>): audit`.",
  ].join("\n");
}

/**
 * Body for a persona command: it routes through the tools, not a hand-written
 * recap. The depth of the run is read from `$ARGUMENTS` with the same whole-token
 * intent the prompt resolver uses (ADR 112): a plan ask runs the audit, the
 * review and the plan; a review ask runs the audit and the review; anything
 * else runs the audit alone. `rule_tool_plan` hands back the operation contract;
 * `rule_tool_impersonation` does the trio bookkeeping.
 *
 * @param {{ role: string, roleName: string }} target
 * @returns {string}
 */
export function personaBody(target) {
  return [
    `Audit, review and plan as a ${target.roleName}: $ARGUMENTS`,
    "",
    "Depth intent: decide the operation from the request before doing anything else, matching whole tokens",
    "case-insensitively.",
    `- A request that names a plan (${PLAN_INTENT_KEYWORDS_LIST}) runs \`operation=plan\`: audit, then review, then plan.`,
    `- Otherwise, a request that names a review (${REVIEW_INTENT_KEYWORDS_LIST}) runs \`operation=review\`: audit, then review.`,
    "- Otherwise, run `operation=audit`: the audit only.",
    "",
    `1. Call \`rule_tool_plan\` with \`role=${target.role}\`, the \`operation\` you just decided and the request`,
    "   typed after this command passed through unchanged as `topic` - that text is this run's binding scope.",
    "   With no request after the command, omit topic and the scope is the whole project.",
    "2. Load the evidence skills the contract names and treat them as source of truth; never invent",
    "   APIs, files, dependencies, commands, or requirements not in the evidence.",
    "3. Perform the operation the contract describes and gather what it needs - measure rather",
    "   than assume, and quote commands and their output for every number.",
    `4. Call \`rule_tool_impersonation\` with \`role=${target.role}\`, the findings and, when a request was given,`,
    "   the same text as `scope` - it writes/refreshes the trio bookkeeping (headers, tables, statuses)",
    "   and leaves findings outside the scope untouched. Fill in the evidence, the finding wording and the steps.",
    "5. If a decision belongs to the user, stop and ask instead of guessing.",
    `6. ${STE100_WRITING_LINE}`,
    `7. ${DEVELOPMENT_PLAN_SHAPE_GUIDE}`,
    "8. Responses are compressed automatically by the server: keep it factual and free of filler.",
    "9. Finish by proposing a conventional commit with a mandatory scope for the documents this run",
    `   wrote, e.g. \`docs(${target.role}): audit\`.`,
  ].join("\n");
}

/**
 * Body for `/rule-persona`: the persona switch, and nothing else.
 *
 * It writes the session record the directives read, so the role survives every
 * prompt, and stops there. `/rule-planning` is the command that runs an
 * operation.
 *
 * @returns {string}
 */
export function personaImpersonationBody() {
  return [
    "Impersonate a persona for the rest of the session: $ARGUMENTS",
    "",
    "The argument is one role id, or `none` to stop. Nothing else: no audit, no review, no plan, no document",
    "edit. `/rule-planning` is the command that does the work.",
    "",
    "1. Call `rule_tool_impersonation` with `role=<the argument>` and `session=true`. `none` clears it.",
    "2. Report the answer in one line: from now on every prompt of this session carries the persona.",
    "3. Then stop. Do not start an audit because a persona was chosen.",
    "",
    "If the argument names no known role, list the personas the tool knows and ask which one, once.",
    "",
    "Nothing is written to the repository by this command, so there is no commit to propose.",
  ].join("\n");
}
