/** Labeled pairs for the six commit-message guardrails in rule-styleguide-git. */

const GIT = "rule-styleguide-git";
const MESSAGE_FILE = ".git/COMMIT_EDITMSG";
const SIGNED = "\n\nSigned-off-by: Pat Example <pat@example.org>\n";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, branch?: string, why: string, code: string}>} */
export const GIT_MESSAGE_CORPUS = [
  {
    rule: "commit-subject-pattern",
    skill: GIT,
    label: "bad",
    fileName: MESSAGE_FILE,
    why: "a subject that is not type(scope): subject",
    code: "docs: missing scope\n",
  },
  {
    rule: "commit-subject-pattern",
    skill: GIT,
    label: "good",
    fileName: MESSAGE_FILE,
    why: "a scoped subject with an accepted type",
    code: `feat(git): add message guardrails${SIGNED}`,
  },
  {
    rule: "commit-scope-required",
    skill: GIT,
    label: "bad",
    fileName: MESSAGE_FILE,
    why: "a bare type has no scope",
    code: "fix: add the rule\n",
  },
  {
    rule: "commit-scope-required",
    skill: GIT,
    label: "good",
    fileName: MESSAGE_FILE,
    why: "a required free-form scope is present",
    code: `fix(git): add the rule${SIGNED}`,
  },
  {
    rule: "commit-dco-trailer",
    skill: GIT,
    label: "bad",
    fileName: MESSAGE_FILE,
    why: "the body has no Signed-off-by trailer",
    code: "feat(git): add message guardrails\n\nWhy this changes the rule.\n",
  },
  {
    rule: "commit-dco-trailer",
    skill: GIT,
    label: "good",
    fileName: MESSAGE_FILE,
    why: "a signed-off body carries the DCO trailer",
    code: `feat(git): add message guardrails${SIGNED}`,
  },
  {
    rule: "commit-subject-length",
    skill: GIT,
    label: "bad",
    fileName: MESSAGE_FILE,
    why: "the subject passes 72 characters",
    code: `feat(git): ${"a".repeat(62)}\n`,
  },
  {
    rule: "commit-subject-length",
    skill: GIT,
    label: "good",
    fileName: MESSAGE_FILE,
    why: "the subject stays inside 72 characters",
    code: `feat(git): add message guardrails${SIGNED}`,
  },
  {
    rule: "commit-body-wrap",
    skill: GIT,
    label: "bad",
    fileName: MESSAGE_FILE,
    why: "a body line passes 72 columns",
    code: `feat(git): add guardrails\n\n${"a".repeat(73)}\n`,
  },
  {
    rule: "commit-body-wrap",
    skill: GIT,
    label: "good",
    fileName: MESSAGE_FILE,
    why: "body lines stay within 72 columns",
    code: `feat(git): add guardrails\n\n${"a".repeat(72)}\n`,
  },
  {
    rule: "commit-no-wip",
    skill: GIT,
    label: "bad",
    fileName: MESSAGE_FILE,
    why: "a WIP subject on main is unfinished work",
    code: `feat(git): WIP add guardrails${SIGNED}`,
  },
  {
    rule: "commit-no-wip",
    skill: GIT,
    label: "good",
    fileName: MESSAGE_FILE,
    branch: "feat/git-rules",
    why: "a fixup! commit is allowed on a feature branch",
    code: "fixup! feat(git): add guardrails\n",
  },
];
